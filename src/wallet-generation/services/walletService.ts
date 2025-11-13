import { ethers } from 'ethers';
import { supabase } from '@/integrations/supabase/client';
import {
  GeneratedWallet,
  NetworkType,
  VerificationWord,
  WalletGenerationError
} from '../types';
import { BitcoinWalletService } from '@/services/bitcoin/BitcoinWalletService';
import { isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';

export class WalletService {

  /**
   * Generate a completely random 12-word mnemonic phrase
   * This ensures each wallet gets a unique seed phrase
   */
  static generateRandomMnemonic(): string[] {
    try {
      // Generate random wallet using ethers.js (crypto-secure)
      const wallet = ethers.Wallet.createRandom();
      const mnemonic = wallet.mnemonic?.phrase;

      if (!mnemonic) {
        throw new Error('Failed to generate mnemonic');
      }

      // Split into array of words
      const words = mnemonic.split(' ');

      // Validate it's exactly 12 words
      if (words.length !== 12) {
        throw new Error('Invalid mnemonic length');
      }

      // Validate mnemonic by trying to create a wallet from it
      try {
        ethers.Wallet.fromPhrase(mnemonic);
      } catch {
        throw new Error('Generated mnemonic is invalid');
      }

      return words;
    } catch (error) {
      throw new WalletGenerationError(
        `Failed to generate mnemonic: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'MNEMONIC_GENERATION_FAILED'
      );
    }
  }

  /**
   * Generate actual wallet from mnemonic (address, private key, etc.)
   */
  static generateWalletFromMnemonic(mnemonic: string[]): { address: string; privateKey: string; publicKey: string } {
    try {
      // Create HD wallet from mnemonic
      const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic.join(' '));
      
      // Derive first account (m/44'/60'/0'/0/0 for Ethereum)
      const account = hdNode.deriveChild(0);
      
      // Create wallet object
      const wallet = new ethers.Wallet(account.privateKey);
      
      return {
        address: wallet.address,
        privateKey: wallet.privateKey,
        publicKey: ethers.SigningKey.computePublicKey(wallet.privateKey)
      };
    } catch (error) {
      throw new WalletGenerationError(
        `Failed to generate wallet from mnemonic: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'WALLET_GENERATION_FAILED'
      );
    }
  }

  /**
   * Generate verification words for user to confirm
   * Selects 3 random positions from the 12-word phrase
   */
  static generateVerificationWords(mnemonic: string[]): VerificationWord[] {
    if (mnemonic.length !== 12) {
      throw new WalletGenerationError('Invalid mnemonic length', 'INVALID_MNEMONIC');
    }

    // Generate 3 random positions (1-based indexing for user display)
    const positions = this.generateRandomPositions(3, 12);

    return positions.map(position => ({
      position,
      word: mnemonic[position - 1], // Convert to 0-based index
      isCorrect: false
    }));
  }

  /**
   * Generate random unique positions from 1 to max
   */
  private static generateRandomPositions(count: number, max: number): number[] {
    const positions: number[] = [];

    while (positions.length < count) {
      const position = Math.floor(Math.random() * max) + 1;
      if (!positions.includes(position)) {
        positions.push(position);
      }
    }

    // Sort positions for better UX
    return positions.sort((a, b) => a - b);
  }

  /**
   * Verify user input against verification words
   */
  static verifyWords(
    mnemonic: string[],
    verificationWords: VerificationWord[],
    userInputs: string[]
  ): boolean {
    if (userInputs.length !== verificationWords.length) {
      return false;
    }

    return verificationWords.every((verificationWord, index) => {
      const userInput = userInputs[index].toLowerCase().trim();
      const correctWord = verificationWord.word.toLowerCase().trim();
      return userInput === correctWord;
    });
  }

  /**
   * Create wallet from mnemonic and network, save to Supabase
   */
  static async createWallet(
    name: string,
    mnemonic: string[],
    network: NetworkType,
    userId: string,
    walletAddress?: string,
    privateKey?: string
  ): Promise<GeneratedWallet> {
    try {
      // Get current authenticated user
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new WalletGenerationError('User not authenticated', 'AUTH_ERROR');
      }

      let address: string;
      let privateKeyHex: string;

      console.log('🔍 createWallet called with:', {
        hasWalletAddress: !!walletAddress,
        hasPrivateKey: !!privateKey,
        mnemonicLength: mnemonic.length,
        networkId: network.id
      });

      if (walletAddress && privateKey) {
        // Use pre-generated wallet data (for private key imports)
        console.log('✅ Using pre-generated wallet data for import');
        address = walletAddress;
        privateKeyHex = privateKey;
      } else {
        // Check if this is a Bitcoin network
        if (isBitcoinNetwork(network.id)) {
          // Generate Bitcoin wallet
          const bitcoinService = BitcoinWalletService.getInstance();
          const bitcoinWallet = await bitcoinService.generateBitcoinWallet(mnemonic.join(' '), network.id);
          address = bitcoinWallet.address;
          privateKeyHex = this.decryptData(bitcoinWallet.encryptedPrivateKey); // This is now WIF format
          
          console.log('₿ Bitcoin wallet data:', {
            address,
            privateKeyFormat: 'WIF',
            derivationPath: network.isTestnet ? "m/84'/1'/0'/0/0" : "m/84'/0'/0'/0/0",
            addressFormat: 'Bech32 (Native SegWit)'
          });
        } else {
          // Generate EVM wallet (existing logic)
          if (mnemonic.length > 0) {
            // Generate from mnemonic
            const walletData = this.generateWalletFromMnemonic(mnemonic);
            address = walletData.address;
            privateKeyHex = walletData.privateKey; // This is hex format
            
            console.log('🔗 EVM wallet data from mnemonic:', {
              address,
              privateKeyFormat: 'Hex',
              derivationPath: "m/44'/60'/0'/0/0",
              addressFormat: 'Ethereum (0x...)'
            });
          } else {
            // For private key imports or when no mnemonic is provided
            // This should not happen in normal flow since we check for pre-generated data above
            throw new WalletGenerationError('No mnemonic provided for wallet generation', 'INVALID_MNEMONIC');
          }
        }
      }

      // Prepare wallet data for database
      const walletData = {
        user_id: userId,
        name: name,
        encrypted_seed_phrase: this.encryptData(mnemonic.join(' ')), // Simple encryption for now
        addresses: {
          main: address,
          derived: [address]
        },
        private_keys: {
          main: this.encryptData(privateKeyHex)
        },
        public_keys: {
          main: isBitcoinNetwork(network.id) 
            ? 'bitcoin_public_key' // Bitcoin public key handling would be different
            : ethers.SigningKey.computePublicKey(privateKeyHex)
        },
        wallet_address: address,
        network: network.id,
        is_active: true,
        import_method: mnemonic.length > 0 ? 'seed_phrase' : 'private_key',
        risk_level: 'low',
        metadata: {
          network_name: network.name,
          network_symbol: network.symbol,
          chain_id: network.chainId || 0, // Bitcoin doesn't use chainId
          verification_words: mnemonic.length > 0 
            ? this.generateVerificationWords(mnemonic).map(vw => ({
                position: vw.position,
                word: vw.word,
                isCorrect: vw.isCorrect
              }))
            : [], // No verification words for private key imports
          creation_method: mnemonic.length > 0 ? 'generated' : 'imported',
          wallet_type: isBitcoinNetwork(network.id) ? 'bitcoin' : 'evm',
          derivation_path: isBitcoinNetwork(network.id) 
            ? (network.isTestnet ? "m/84'/1'/0'/0/0" : "m/84'/0'/0'/0/0")
            : "m/44'/60'/0'/0/0",
          address_format: isBitcoinNetwork(network.id) ? 'bech32' : 'ethereum',
          private_key_format: isBitcoinNetwork(network.id) ? 'wif' : 'hex'
        } as any
      };

      // Insert into database
      const { data: dbWallet, error: dbError } = await supabase
        .from('generated_wallets')
        .insert(walletData)
        .select()
        .single();

      if (dbError) {
        console.error('Database error:', dbError);
        throw new WalletGenerationError(
          `Failed to save wallet to database: ${dbError.message}`,
          'DATABASE_ERROR'
        );
      }

      // Initialize multi-network support for the wallet
      try {
        const { error: initError } = await supabase.rpc('initialize_multi_network_wallet', {
          wallet_id: dbWallet.id,
          user_id: userId,
          initial_network: network.id
        });

        if (initError) {
          console.warn('Failed to initialize multi-network support:', initError);
          // Don't throw error - wallet creation should still succeed
        } else {
          console.log('Multi-network support initialized successfully');
        }
      } catch (error) {
        console.warn('Error initializing multi-network support:', error);
        // Don't throw error - wallet creation should still succeed
      }

      // Return the generated wallet object
      const generatedWallet: GeneratedWallet = {
        id: dbWallet.id,
        name,
        address: address,
        privateKey: privateKeyHex,
        mnemonic,
        network,
        createdAt: Date.now(),
        isActive: true
      };

      return generatedWallet;

    } catch (error) {
      if (error instanceof WalletGenerationError) {
        throw error;
      }
      throw new WalletGenerationError(
        `Failed to create wallet: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'WALLET_CREATION_FAILED'
      );
    }
  }

  /**
   * Simple encryption function (in production, use proper encryption)
   * TODO: Implement proper encryption with user-specific keys
   */
  private static encryptData(data: string): string {
    // For now, using a simple base64 encoding
    // In production, implement proper encryption with user-specific keys
    return btoa(data);
  }

  /**
   * Simple decryption function
   * Handles double Base64 encoding used in the database
   */
  private static decryptData(encryptedData: string): string {
    try {
      // First Base64 decode
      const firstDecoded = atob(encryptedData);
      
      // Check if it's double encoded by trying to decode again
      try {
        // Second Base64 decode
        const secondDecoded = atob(firstDecoded);
        console.log('🔍 Double Base64 decoded private key');
        return secondDecoded;
      } catch {
        // If second decode fails, it's only single encoded
        console.log('🔍 Single Base64 decoded private key');
        return firstDecoded;
      }
    } catch {
      throw new WalletGenerationError('Failed to decrypt data', 'DECRYPTION_ERROR');
    }
  }

  /**
   * Get user's wallets from database
   */
  static async getUserWallets(userId: string): Promise<any[]> {
    try {
      const { data: wallets, error } = await supabase
        .from('generated_wallets')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        throw new WalletGenerationError(
          `Failed to fetch wallets: ${error.message}`,
          'DATABASE_ERROR'
        );
      }

      console.log('🔍 getUserWallets - Raw wallet data from DB:', wallets);
      wallets?.forEach(wallet => {
        console.log(`🔍 Wallet ${wallet.id}: network = "${wallet.network}", address = ${wallet.wallet_address}`);
      });

      // Attach decrypted private key for signing transactions from generated wallets
      const withPrivateKeys = (wallets || []).map((w: any) => {
        let privateKey: string | undefined;
        try {
          const encrypted = w?.private_keys?.main;
          if (encrypted && typeof encrypted === 'string') {
            privateKey = this.decryptData(encrypted);
          }
        } catch (e) {
          console.warn('Failed to decrypt private key for wallet', w?.id, e);
        }
        return { ...w, privateKey };
      });

      return withPrivateKeys;
    } catch (error) {
      if (error instanceof WalletGenerationError) {
        throw error;
      }
      throw new WalletGenerationError(
        `Failed to fetch wallets: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'FETCH_ERROR'
      );
    }
  }

  /**
   * Validate wallet name
   */
  static validateWalletName(name: string): { isValid: boolean; error?: string } {
    if (!name || name.trim().length === 0) {
      return { isValid: false, error: 'Wallet name is required' };
    }

    if (name.trim().length < 3) {
      return { isValid: false, error: 'Wallet name must be at least 3 characters' };
    }

    if (name.trim().length > 50) {
      return { isValid: false, error: 'Wallet name must be less than 50 characters' };
    }

    return { isValid: true };
  }

  /**
   * Fetch real-time balance from blockchain for a specific wallet
   */
  static async fetchWalletBalance(walletAddress: string, networkId: string): Promise<string> {
    try {
      // Check if this is a Bitcoin network
      if (isBitcoinNetwork(networkId)) {
        console.log(`₿ Fetching Bitcoin balance for ${walletAddress} on ${networkId}`);
        const bitcoinService = BitcoinWalletService.getInstance();
        const balance = await bitcoinService.fetchBitcoinBalance(walletAddress, networkId);
        return balance.toString();
      }
      
      // Import ALCHEMY_CONFIG dynamically to avoid circular dependencies
      const { ALCHEMY_CONFIG } = await import('@/config/alchemy');
      
      const provider = new ethers.JsonRpcProvider(ALCHEMY_CONFIG.getRpcUrl(networkId));
      const balance = await provider.getBalance(walletAddress);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error(`Failed to fetch balance for ${walletAddress} on ${networkId}:`, error);
      throw new WalletGenerationError(
        `Failed to fetch balance: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'BALANCE_FETCH_FAILED'
      );
    }
  }

  /**
   * Update all wallet balances for a user from blockchain
   */
  static async updateWalletBalances(userId: string): Promise<void> {
    try {
      const wallets = await this.getUserWallets(userId);
      
      for (const wallet of wallets) {
        try {
          const currentBalance = await this.fetchWalletBalance(wallet.wallet_address, wallet.network);
          
          // Update database with new balance
          const { error } = await supabase
            .from('generated_wallets')
            .update({ 
              balance_cache: { main: parseFloat(currentBalance) },
              last_balance_update: new Date().toISOString()
            })
            .eq('id', wallet.id);

          if (error) {
            console.error(`Failed to update balance for wallet ${wallet.id}:`, error);
          }
        } catch (error) {
          console.error(`Failed to update balance for wallet ${wallet.id}:`, error);
          // Continue with other wallets even if one fails
        }
      }
    } catch (error) {
      throw new WalletGenerationError(
        `Failed to update wallet balances: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'BALANCE_UPDATE_FAILED'
      );
    }
  }

  /**
   * Get wallet balance with automatic blockchain fetch if cache is stale
   */
  static async getWalletBalanceWithRefresh(walletId: string, forceRefresh: boolean = false): Promise<number> {
    try {
      // Get wallet from database
      const { data: wallet, error } = await supabase
        .from('generated_wallets')
        .select('*')
        .eq('id', walletId)
        .single();

      if (error || !wallet) {
        throw new Error('Wallet not found');
      }

      // Check if cache is stale (older than 5 minutes) or force refresh requested
      const cacheAge = wallet.last_balance_update 
        ? Date.now() - new Date(wallet.last_balance_update).getTime()
        : Infinity;
      
      const isStale = cacheAge > 5 * 60 * 1000; // 5 minutes

      if (forceRefresh || isStale) {
        // Fetch fresh balance from blockchain
        const freshBalance = await this.fetchWalletBalance(wallet.wallet_address, wallet.network);
        
        // Update cache
        await supabase
          .from('generated_wallets')
          .update({ 
            balance_cache: { main: parseFloat(freshBalance) },
            last_balance_update: new Date().toISOString()
          })
          .eq('id', walletId);

        return parseFloat(freshBalance);
      }

      // Return cached balance
      return (wallet.balance_cache as any)?.main || 0;
    } catch (error) {
      console.error(`Failed to get wallet balance for ${walletId}:`, error);
      return 0;
    }
  }

  /**
   * Fetch real transaction history from blockchain for a wallet
   * @param walletAddress - The wallet address to fetch transactions for
   * @param networkId - The network to fetch transactions from
   * @param fromBlock - Optional: Start block number for incremental fetching
   * @param toBlock - Optional: End block number for incremental fetching
   */
  static async fetchWalletTransactions(walletAddress: string, networkId: string, fromBlock?: number, toBlock?: number): Promise<any[]> {
    try {
      console.log(`🔍 fetchWalletTransactions called with: walletAddress=${walletAddress}, networkId="${networkId}"`);
      
      // Validate address compatibility with network
      if (isBitcoinNetwork(networkId)) {
        // For Bitcoin networks, address should start with '1', '3', 'bc1', or 'tb1'
        if (!walletAddress.match(/^(1|3|bc1|tb1)/)) {
          console.log(`⚠️ Invalid Bitcoin address format: ${walletAddress}`);
          return [];
        }
      } else {
        // For EVM networks, address should be a valid Ethereum address (0x...)
        if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
          console.log(`⚠️ Invalid EVM address format for ${networkId}: ${walletAddress}`);
          return [];
        }
      }
      
      // Check if this is a Bitcoin network
      if (isBitcoinNetwork(networkId)) {
        console.log(`₿ Fetching Bitcoin transactions for ${walletAddress} on ${networkId}`);
        const bitcoinService = BitcoinWalletService.getInstance();
        const bitcoinTxs = await bitcoinService.fetchBitcoinTransactions(walletAddress, networkId, 50);
        
        console.log(`₿ Raw Bitcoin transactions received:`, bitcoinTxs);
        console.log(`₿ Number of Bitcoin transactions:`, bitcoinTxs.length);
        
        // Convert Bitcoin transactions to unified format
        const unifiedTxs = bitcoinTxs.map((tx, index) => {
          console.log(`₿ CONVERTING BITCOIN TRANSACTION ${index + 1}/${bitcoinTxs.length}:`, {
            originalTx: tx,
            walletAddress,
            txFrom: tx.from,
            txTo: tx.to,
            txValue: tx.value
          });
          
          // Determine transaction type based on wallet address
          // For Bitcoin, we need to check if the wallet appears in inputs (outgoing) or outputs (incoming)
          const walletLower = walletAddress.toLowerCase();
          
          // Enhanced Bitcoin transaction direction detection
          // Check if wallet appears in any inputs (outgoing transaction)
          const isOutgoing = tx.from && tx.from.toLowerCase() === walletLower;
          
          // Check if wallet appears in any outputs (incoming transaction)  
          const isIncoming = tx.to && tx.to.toLowerCase() === walletLower;
          
          // Additional check: look for wallet in transaction details if available
          let walletInInputs = false;
          let walletInOutputs = false;
          
          // Check if we have detailed transaction data
          const rawTx = tx as any; // Type assertion to access raw transaction data
          if (rawTx.inputs && rawTx.outputs) {
            walletInInputs = rawTx.inputs.some((input: any) => 
              input.addresses?.some((addr: string) => addr.toLowerCase() === walletLower)
            );
            walletInOutputs = rawTx.outputs.some((output: any) => 
              output.addresses?.some((addr: string) => addr.toLowerCase() === walletLower)
            );
          }
          
          console.log(`₿ ENHANCED TRANSACTION DIRECTION CHECK:`, {
            walletAddress: walletLower,
            txFrom: tx.from,
            txTo: tx.to,
            isOutgoing,
            isIncoming,
            walletInInputs,
            walletInOutputs,
            txValue: tx.value,
            hasDetailedData: !!(rawTx.inputs && rawTx.outputs)
          });
          
          let transactionType = 'incoming'; // Default to incoming
          
          // Use enhanced detection if available, otherwise fall back to simple detection
          if (rawTx.inputs && rawTx.outputs) {
            if (walletInInputs && !walletInOutputs) {
              transactionType = 'outgoing';
            } else if (walletInOutputs && !walletInInputs) {
              transactionType = 'incoming';
            } else if (walletInInputs && walletInOutputs) {
              // Self-transfer - determine based on net amount
              transactionType = 'outgoing'; // Default self-transfers to outgoing
            }
          } else {
            // Fallback to simple detection
            if (isOutgoing && !isIncoming) {
              transactionType = 'outgoing';
            } else if (isIncoming && !isOutgoing) {
              transactionType = 'incoming';
            } else if (isOutgoing && isIncoming) {
              // Self-transfer - determine based on net amount
              transactionType = 'outgoing'; // Default self-transfers to outgoing
            }
          }
          
          console.log(`₿ DETERMINED TRANSACTION TYPE:`, transactionType);
          
          const unifiedTx = {
            id: tx.hash || `bitcoin_${index}`, // Use hash as unique ID, fallback if missing
            hash: tx.hash || `bitcoin_${index}`, // Ensure hash is always present
            from: tx.from || 'Unknown',
            to: tx.to || 'Unknown',
            value: tx.value || 0,
            amount: tx.value || 0, // Add amount field for consistency
            timestamp: (tx.time || 0) * 1000, // Convert Unix timestamp (seconds) to milliseconds to match EVM format
            blockNumber: tx.block_height || 0,
            confirmations: tx.confirmations || 0,
            network: networkId,
            type: transactionType,
            status: tx.status === 'pending' ? 'pending' : 'confirmed',
            fee: tx.fee || 0
          };
          
          console.log(`₿ UNIFIED TRANSACTION CREATED:`, {
            ...unifiedTx,
            debugInfo: {
              originalTx: tx,
              walletAddress,
              transactionType,
              isOutgoing,
              isIncoming,
              valueBTC: tx.value,
              timestamp: new Date(unifiedTx.timestamp).toISOString()
            }
          });
          
          return unifiedTx;
        });
        
        console.log(`₿ Unified Bitcoin transactions:`, unifiedTxs);
        console.log(`₿ Sample Bitcoin transaction after conversion:`, unifiedTxs[0]);
        console.log(`₿ Returning ${unifiedTxs.length} Bitcoin transactions`);
        
        // Additional validation: ensure all Bitcoin transactions have valid data
        const validatedTxs = unifiedTxs.filter(tx => {
          const isValid = tx.hash && tx.hash !== 'Unknown' && tx.value > 0;
          if (!isValid) {
            console.log(`₿ FILTERING OUT INVALID BITCOIN TRANSACTION:`, tx);
          }
          return isValid;
        });
        
        console.log(`₿ Validated Bitcoin transactions: ${validatedTxs.length}/${unifiedTxs.length}`);
        
        return validatedTxs;
      }
      
      // Import ALCHEMY_CONFIG dynamically to avoid circular dependencies
      const { ALCHEMY_CONFIG } = await import('@/config/alchemy');
      
      // Only Alchemy networks support getAssetTransfers
      if (!networkId.includes('alchemy.com') && !['ethereum', 'ethereum-sepolia', 'polygon', 'polygon-amoy', 'arbitrum', 'arbitrum-sepolia', 'bsc', 'bsc-testnet'].includes(networkId)) {
        console.log(`❌ Network ${networkId} not supported for transaction fetching`);
        return [];
      }
      
      console.log(`✅ Network ${networkId} is supported for transaction fetching`);

      const rpcUrl = ALCHEMY_CONFIG.getRpcUrl(networkId);
      console.log(`🔍 Constructed RPC URL for "${networkId}": ${rpcUrl}`);
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      
      // Determine block range
      let blockFrom: number;
      let blockTo: number;
      
      if (fromBlock !== undefined && toBlock !== undefined) {
        // Incremental fetching - use provided block range
        blockFrom = fromBlock;
        blockTo = toBlock;
        console.log(`🔄 Incremental fetch: ${walletAddress} on ${networkId} from block ${blockFrom} to ${blockTo}`);
        } else {
          // Full fetch - get latest block and look at last 2,000,000 blocks (maximum range)
          const latestBlock = await provider.getBlockNumber();
          blockFrom = Math.max(0, latestBlock - 2000000);
          blockTo = latestBlock;
          console.log(`📥 Full fetch: ${walletAddress} on ${networkId} from block ${blockFrom} to ${blockTo}`);
        }
      
      // Use Alchemy's getAssetTransfers API to get all transfers
      // Query for both incoming and outgoing transfers
      
      // Determine categories based on network - some networks don't support "internal" category
      const isTestnet = networkId.includes('testnet') || networkId.includes('amoy') || networkId.includes('sepolia') || networkId.includes('goerli');
      const isArbitrum = networkId.includes('arbitrum');
      const isBSC = networkId.includes('bsc');
      const categories = (isTestnet || isArbitrum || isBSC)
        ? ['external', 'erc20', 'erc721', 'erc1155'] // Exclude 'internal' for testnets, Arbitrum, and BSC
        : ['external', 'internal', 'erc20', 'erc721', 'erc1155']; // Include 'internal' for other mainnets
      
      console.log(`Using categories for ${networkId}:`, categories);
      
      // Fetch multiple pages to get more transactions (up to 3000 total)
      const allIncomingTransfers = [];
      const allOutgoingTransfers = [];
      
      // Fetch up to 3 pages (3000 transactions total)
      let incomingPageKey = undefined;
      let outgoingPageKey = undefined;
      
      for (let page = 0; page < 3; page++) {
        const [incomingTransfers, outgoingTransfers] = await Promise.all([
          // Incoming transfers (to this wallet)
          provider.send('alchemy_getAssetTransfers', [{
            fromBlock: `0x${blockFrom.toString(16)}`,
            toBlock: `0x${blockTo.toString(16)}`,
            toAddress: walletAddress,
            category: categories,
            maxCount: '0x3e8', // 1000 transfers (Alchemy API limit)
            ...(incomingPageKey && { pageKey: incomingPageKey })
          }]),
          // Outgoing transfers (from this wallet)
          provider.send('alchemy_getAssetTransfers', [{
            fromBlock: `0x${blockFrom.toString(16)}`,
            toBlock: `0x${blockTo.toString(16)}`,
            fromAddress: walletAddress,
            category: categories,
            maxCount: '0x3e8', // 1000 transfers (Alchemy API limit)
            ...(outgoingPageKey && { pageKey: outgoingPageKey })
          }])
        ]);
        
        // Add transfers to our collection
        if (incomingTransfers.transfers) {
          allIncomingTransfers.push(...incomingTransfers.transfers);
        }
        if (outgoingTransfers.transfers) {
          allOutgoingTransfers.push(...outgoingTransfers.transfers);
        }
        
        // Update pageKeys for next iteration
        incomingPageKey = incomingTransfers.pageKey;
        outgoingPageKey = outgoingTransfers.pageKey;
        
        // If we got less than 1000 transfers and no pageKey, we've reached the end
        const incomingCount = incomingTransfers.transfers?.length || 0;
        const outgoingCount = outgoingTransfers.transfers?.length || 0;
        
        if (incomingCount < 1000 && outgoingCount < 1000 && !incomingPageKey && !outgoingPageKey) {
          console.log(`🔍 Page ${page}: Reached end of transactions (incoming: ${incomingCount}, outgoing: ${outgoingCount})`);
          break;
        }
        
        console.log(`🔍 Page ${page}: Fetched ${incomingCount} incoming + ${outgoingCount} outgoing transfers`);
      }
      
      const incomingTransfers = { transfers: allIncomingTransfers };
      const outgoingTransfers = { transfers: allOutgoingTransfers };

      // Debug: Log what Alchemy API returned
      console.log('🔍 Alchemy API Response - Incoming:', {
        hasTransfers: !!incomingTransfers.transfers,
        transferCount: incomingTransfers.transfers?.length || 0,
        sampleTransfer: incomingTransfers.transfers?.[0]
      });
      console.log('🔍 Alchemy API Response - Outgoing:', {
        hasTransfers: !!outgoingTransfers.transfers,
        transferCount: outgoingTransfers.transfers?.length || 0,
        sampleTransfer: outgoingTransfers.transfers?.[0]
      });
      
      const transactions = [];
      
      // Process incoming transfers
      if (incomingTransfers.transfers) {
        for (const transfer of incomingTransfers.transfers) {
          transactions.push({
            id: transfer.hash, // Use hash as unique ID
            hash: transfer.hash,
            from: transfer.from,
            to: transfer.to,
            amount: transfer.value || '0', // UI expects 'amount'
            value: transfer.value || '0', // Keep for compatibility
            asset: transfer.asset || 'ETH',
            category: transfer.category,
            timestamp: Date.now(), // We'll get this from block data
            blockNumber: transfer.blockNum, // UI expects 'blockNumber'
            blockNum: transfer.blockNum, // Keep for compatibility
            network: networkId,
            type: 'incoming',
            status: 'confirmed' // Add status for UI
          });
        }
      }

      // Process outgoing transfers
      if (outgoingTransfers.transfers) {
        for (const transfer of outgoingTransfers.transfers) {
          transactions.push({
            id: transfer.hash, // Use hash as unique ID
            hash: transfer.hash,
            from: transfer.from,
            to: transfer.to,
            amount: transfer.value || '0', // UI expects 'amount'
            value: transfer.value || '0', // Keep for compatibility
            asset: transfer.asset || 'ETH',
            category: transfer.category,
            timestamp: Date.now(), // We'll get this from block data
            blockNumber: transfer.blockNum, // UI expects 'blockNumber'
            blockNum: transfer.blockNum, // Keep for compatibility
            network: networkId,
            type: 'outgoing',
            status: 'confirmed' // Add status for UI
          });
        }
      }

      // Get block timestamps for transactions
      for (const tx of transactions) {
        try {
          const block = await provider.getBlock(tx.blockNum);
          if (block) {
            tx.timestamp = block.timestamp * 1000; // Convert to milliseconds
          }
        } catch (error) {
          console.warn(`Failed to get block ${tx.blockNum} timestamp:`, error);
        }
      }

      // Sort by timestamp (newest first)
      transactions.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      
      console.log(`✅ Found ${transactions.length} transactions for ${walletAddress} on ${networkId}`);
      
      // Debug: Log the first few transactions if any found
      if (transactions.length > 0) {
        console.log('🔍 Sample transactions:', transactions.slice(0, 5).map(tx => ({
          id: tx.id,
          hash: tx.hash,
          type: tx.type,
          amount: tx.amount,
          network: tx.network,
          timestamp: tx.timestamp
        })));
        console.log(`🔍 Total transactions processed: ${transactions.length}`);
        
        // Debug: Check for the specific missing transaction
        const missingTx = transactions.find(tx => tx.hash?.includes('9f7114') || tx.hash?.includes('5c5dfda3'));
        if (missingTx) {
          console.log(`🎯 FOUND MISSING TRANSACTION:`, missingTx);
        } else {
          console.log(`❌ Missing transaction 0x9f7114...5c5dfda3 NOT found in ${transactions.length} transactions for ${walletAddress} on ${networkId}`);
          console.log(`🔍 All transaction hashes:`, transactions.map(tx => tx.hash?.slice(0, 8)));
        }
      } else {
        console.log(`❌ No transactions found for ${walletAddress} on ${networkId}`);
      }
      
      return transactions;
        
    } catch (error) {
      console.error(`Failed to fetch transactions for ${walletAddress} on ${networkId}:`, error);
      throw new WalletGenerationError(
        `Failed to fetch transactions: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'TRANSACTION_FETCH_FAILED'
      );
    }
  }

  /**
   * Fetch transaction history for all user wallets
   */
  static async fetchUserTransactionHistory(userId: string): Promise<any[]> {
    try {
      const wallets = await this.getUserWallets(userId);
      const allTransactions = [];
      
      for (const wallet of wallets) {
        try {
          const walletTransactions = await this.fetchWalletTransactions(wallet.wallet_address, wallet.network);
          allTransactions.push(...walletTransactions);
        } catch (error) {
          console.error(`Failed to fetch transactions for wallet ${wallet.id} on ${wallet.network}:`, error);
          // Continue with other wallets even if one fails
        }
      }
      
      // Sort all transactions by timestamp (newest first)
      return allTransactions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
    } catch (error) {
      throw new WalletGenerationError(
        `Failed to fetch user transaction history: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'USER_TRANSACTION_FETCH_FAILED'
      );
    }
  }
}
