/**
 * WORKING BITCOIN TRANSACTION SERVICE
 * Using bitcoinjs-lib with working APIs for reliable Bitcoin transactions
 */

import * as bitcoin from 'bitcoinjs-lib';
import { ECPairFactory } from 'ecpair';
import * as tinysecp from 'tiny-secp256k1';
import { getBitcoinNetworkById } from './BitcoinNetworks';
import { BitcoinProxyService } from './BitcoinProxyService';

// Initialize ECPair with tiny-secp256k1
const ECPair = ECPairFactory(tinysecp);

export interface BitcoinUTXO {
  txid: string;
  vout: number;
  value: number; // in satoshis
  scriptPubKey: string;
  confirmations: number;
}

export interface BitcoinTransactionInput {
  txid: string;
  vout: number;
  scriptPubKey: Buffer;
  value: number;
}

export interface BitcoinTransactionOutput {
  address: string;
  value: number; // in satoshis
}

export interface BitcoinTransactionData {
  inputs: BitcoinTransactionInput[];
  outputs: BitcoinTransactionOutput[];
  fee: number; // in satoshis
  changeAddress?: string;
  changeValue?: number; // in satoshis
}

export interface BitcoinFeeEstimate {
  slow: number; // sat/vB
  medium: number; // sat/vB
  fast: number; // sat/vB
}

export class BitcoinTransactionService {
  private static instance: BitcoinTransactionService;

  private constructor() {}

  public static getInstance(): BitcoinTransactionService {
    if (!BitcoinTransactionService.instance) {
      BitcoinTransactionService.instance = new BitcoinTransactionService();
    }
    return BitcoinTransactionService.instance;
  }

  /**
   * Get Bitcoin fee estimates from mempool.space API
   */
  async getFeeEstimates(networkId: string): Promise<BitcoinFeeEstimate> {
    try {
      const isTestnet = networkId === 'bitcoin-testnet';
      const apiUrl = isTestnet 
        ? 'https://mempool.space/testnet/api/v1/fees/recommended'
        : 'https://mempool.space/api/v1/fees/recommended';

      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch fee estimates: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        slow: Math.max(data.economyFee || 1, 20), // Minimum 20 sat/vB
        medium: Math.max(data.hourFee || 10, 50), // Minimum 50 sat/vB
        fast: Math.max(data.fastestFee || 20, 100) // Minimum 100 sat/vB
      };
    } catch (error) {
      console.error('Error fetching Bitcoin fee estimates:', error);
      // Return fallback fees with higher minimums
      return {
        slow: 20,
        medium: 50,
        fast: 100
      };
    }
  }

  /**
   * Fetch UTXOs using multiple endpoints to handle CORS
   */
  async fetchUTXOs(address: string, networkId: string): Promise<BitcoinUTXO[]> {
    try {
      console.log('🔍 Fetching UTXOs:', {
        address,
        networkId
      });

      const isTestnet = networkId === 'bitcoin-testnet';
      
      // Multiple endpoints to try (in order of preference)
      const endpoints = isTestnet ? [
        `https://blockstream.info/testnet/api/address/${address}/utxo`,
        `https://mempool.space/testnet/api/address/${address}/utxo`
      ] : [
        `https://blockstream.info/api/address/${address}/utxo`,
        `https://mempool.space/api/address/${address}/utxo`
      ];

      let lastError: Error | null = null;

      for (const endpoint of endpoints) {
        try {
          console.log('🔍 Trying UTXO endpoint:', endpoint);
          
          const response = await fetch(endpoint);
          if (response.ok) {
            const utxos = await response.json();
            console.log('🔍 UTXOs fetched successfully from', endpoint, ':', utxos);
            
            if (!Array.isArray(utxos)) {
              throw new Error('Invalid UTXO response format');
            }

            if (utxos.length === 0) {
              console.log('🔍 No UTXOs found for address:', address);
              throw new Error('No UTXOs found for this address. Please ensure the address has received Bitcoin.');
            }
            
            const mappedUtxos = utxos.map((utxo: any) => {
              let scriptPubKey = utxo.scriptPubKey;
              
              // If scriptPubKey is missing, generate it from the address
              if (!scriptPubKey) {
                console.log(`🔍 UTXO ${utxo.txid}:${utxo.vout} missing scriptPubKey, generating from address ${address}`);
                try {
                  const network = getBitcoinNetworkById(networkId);
                  if (network) {
                    const bitcoinNetwork = network.testnet ? bitcoin.networks.testnet : bitcoin.networks.bitcoin;
                    const script = bitcoin.address.toOutputScript(address, bitcoinNetwork);
                    scriptPubKey = script.toString('hex');
                    console.log(`🔍 Generated scriptPubKey: ${scriptPubKey}`);
                  }
                } catch (error) {
                  console.error(`🔍 Failed to generate scriptPubKey for address ${address}:`, error);
                }
              }
              
              return {
                txid: utxo.txid,
                vout: utxo.vout,
                value: utxo.value,
                scriptPubKey: scriptPubKey,
                confirmations: utxo.status?.confirmed ? utxo.status.block_height : 0
              };
            });

            console.log('🔍 Mapped UTXOs:', mappedUtxos);
            return mappedUtxos;
          } else {
            console.warn('❌ UTXO endpoint failed:', endpoint, response.status);
            lastError = new Error(`${endpoint}: ${response.status} ${response.statusText}`);
          }
        } catch (error) {
          console.warn('❌ UTXO endpoint error:', endpoint, error.message);
          lastError = error as Error;
          continue; // Try next endpoint
        }
      }

      // If all endpoints failed, throw the last error
      throw new Error(`All UTXO endpoints failed. Last error: ${lastError?.message}`);
    } catch (error) {
      console.error('Error fetching UTXOs:', error);
      throw new Error(`Failed to fetch UTXOs: ${error.message}`);
    }
  }

  /**
   * Create Bitcoin transaction using bitcoinjs-lib
   */
  async createTransaction(
    networkId: string,
    recipientAddress: string,
    amount: number, // in BTC
    privateKeyWIF: string,
    utxos: BitcoinUTXO[],
    feeRate: number = 50 // sat/vB - Increased for better relay acceptance
  ): Promise<{
    transaction: bitcoin.Transaction;
    transactionData: BitcoinTransactionData;
    rawTransaction: string;
  }> {
    try {
      console.log('🔍 Creating Bitcoin transaction with bitcoinjs-lib:', {
        networkId,
        recipientAddress,
        amount,
        feeRate,
        utxosCount: utxos.length
      });

      const network = getBitcoinNetworkById(networkId);
      if (!network) {
        throw new Error(`Bitcoin network not found: ${networkId}`);
      }

      const bitcoinNetwork = network.testnet ? bitcoin.networks.testnet : bitcoin.networks.bitcoin;
      const amountSatoshis = Math.floor(amount * 100000000); // Convert BTC to satoshis

      // Check dust limit
      const dustLimit = 546;
      if (amountSatoshis < dustLimit) {
        throw new Error(`Amount too small: ${amountSatoshis} satoshis is below the dust limit of ${dustLimit} satoshis`);
      }

      // Select UTXOs using simple greedy algorithm
      const { selectedUTXOs, totalValue, estimatedFee } = this.selectUTXOs(utxos, amountSatoshis, feeRate);

      if (selectedUTXOs.length === 0) {
        throw new Error('No suitable UTXOs found');
      }

      if (totalValue < amountSatoshis + estimatedFee) {
        throw new Error('Insufficient funds');
      }

      // Create PSBT
      const psbt = new bitcoin.Psbt({ network: bitcoinNetwork });

      // Add inputs
      const inputs: BitcoinTransactionInput[] = [];
      for (const utxo of selectedUTXOs) {
        if (!utxo.scriptPubKey) {
          throw new Error(`UTXO ${utxo.txid}:${utxo.vout} has undefined scriptPubKey`);
        }
        
        const scriptPubKey = Buffer.from(utxo.scriptPubKey, 'hex');
        // CRITICAL FIX: addInput expects 'hash' as little-endian buffer
        const txidBuffer = Buffer.from(utxo.txid, 'hex').reverse();

        psbt.addInput({
          hash: txidBuffer, // Use reversed (little-endian) txid
          index: utxo.vout,
          witnessUtxo: {
            script: scriptPubKey,
            value: utxo.value
          }
        });

        inputs.push({
          txid: utxo.txid,
          vout: utxo.vout,
          scriptPubKey,
          value: utxo.value
        });
      }

      // Add recipient output
      psbt.addOutput({
        address: recipientAddress,
        value: amountSatoshis
      });

      // Calculate change
      const changeValue = totalValue - amountSatoshis - estimatedFee;
      const outputs: BitcoinTransactionOutput[] = [
        {
          address: recipientAddress,
          value: amountSatoshis
        }
      ];

      // Add change output if there's change
      let changeAddress: string | undefined;
      if (changeValue > dustLimit) {
        changeAddress = this.getChangeAddress(privateKeyWIF, bitcoinNetwork);
        psbt.addOutput({
          address: changeAddress,
          value: changeValue
        });
        outputs.push({
          address: changeAddress,
          value: changeValue
        });
      }

      // Create keyPair from WIF
      const keyPair = ECPair.fromWIF(privateKeyWIF, bitcoinNetwork);

      // Create a compatible signer
      const signer = {
        publicKey: Buffer.from(keyPair.publicKey),
        sign: (hash: Buffer) => {
          const sig = keyPair.sign(hash);
          return Buffer.isBuffer(sig) ? sig : Buffer.from(sig);
        }
      };

      // Sign inputs
      for (let i = 0; i < psbt.inputCount; i++) {
        psbt.signInput(i, signer);
      }

      // Finalize all inputs
      psbt.finalizeAllInputs();

      // Extract transaction
      const transaction = psbt.extractTransaction();
      const rawTransaction = transaction.toHex();

      const transactionData: BitcoinTransactionData = {
        inputs,
        outputs,
        fee: estimatedFee,
        changeAddress,
        changeValue: changeValue > dustLimit ? changeValue : undefined
      };

      console.log('✅ Bitcoin transaction created successfully:', {
        rawTransactionLength: rawTransaction.length,
        inputsCount: inputs.length,
        outputsCount: outputs.length,
        fee: estimatedFee
      });

      return {
        transaction,
        transactionData,
        rawTransaction
      };
    } catch (error) {
      console.error('Error creating Bitcoin transaction:', error);
      throw new Error(`Failed to create Bitcoin transaction: ${error.message}`);
    }
  }

  /**
   * Broadcast Bitcoin transaction using multiple endpoints to handle CORS
   */
  async broadcastTransaction(rawTransaction: string, networkId: string): Promise<string> {
    try {
      console.log('🔍 Broadcasting transaction:', rawTransaction.substring(0, 100) + '...');

      const isTestnet = networkId === 'bitcoin-testnet';
      
      // EXACT SAME ENDPOINTS AS TERMINAL IMPLEMENTATION
      const endpoints = isTestnet ? [
        'https://mempool.space/testnet/api/tx',
        'https://blockstream.info/testnet/api/tx'
      ] : [
        'https://mempool.space/api/tx',
        'https://blockstream.info/api/tx'
      ];

      let lastError: Error | null = null;

      for (const endpoint of endpoints) {
        try {
          console.log('Broadcasting to', endpoint);
          
          // EXACT SAME FETCH AS TERMINAL IMPLEMENTATION
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: rawTransaction
          });

          const body = await response.text();
          console.log('Status:', response.status, 'Body:', body);

          if (response.ok) {
            console.log('Broadcast success. TXID:', body);
            return body;
          } else {
            console.warn('Broadcast failed at', endpoint, '—', body);
            lastError = new Error(`${endpoint}: ${response.status} ${response.statusText} - ${body}`);
          }
        } catch (error) {
          console.warn('Error broadcasting to', endpoint, error.message);
          lastError = error as Error;
          continue; // Try next endpoint
        }
      }

      // If all endpoints failed, try proxy as final fallback
      console.log('🔍 All direct endpoints failed, trying proxy...');
      try {
        const proxyService = BitcoinProxyService.getInstance();
        return await proxyService.broadcastTransaction(rawTransaction, networkId);
      } catch (proxyError) {
        console.error('❌ Proxy also failed:', proxyError);
        throw new Error(`All broadcasting methods failed. Direct: ${lastError?.message}, Proxy: ${proxyError.message}`);
      }
    } catch (error) {
      console.error('Error broadcasting Bitcoin transaction:', error);
      throw new Error(`Failed to broadcast transaction: ${error.message}`);
    }
  }

  /**
   * Send Bitcoin transaction (complete flow)
   */
  async sendBitcoinTransaction(
    fromAddress: string,
    toAddress: string,
    amount: number, // in BTC
    privateKeyWIF: string,
    networkId: string,
    feeRate: number = 50 // Default fee rate in sat/vB
  ): Promise<string> {
    try {
      console.log('🔍 Sending Bitcoin transaction:', {
        fromAddress,
        toAddress,
        amount,
        networkId
      });

      // Fetch UTXOs
      const utxos = await this.fetchUTXOs(fromAddress, networkId);
      
      // Create transaction with specified fee rate
      const { rawTransaction } = await this.createTransaction(
        networkId,
        toAddress,
        amount,
        privateKeyWIF,
        utxos,
        feeRate
      );

      // Broadcast transaction
      const txHash = await this.broadcastTransaction(rawTransaction, networkId);
      
      console.log('✅ Bitcoin transaction sent successfully:', txHash);
      return txHash;
    } catch (error) {
      console.error('Error sending Bitcoin transaction:', error);
      throw new Error(`Failed to send Bitcoin transaction: ${error.message}`);
    }
  }

  /**
   * Get transaction status from mempool.space
   */
  async getTransactionStatus(txHash: string, networkId: string): Promise<{
    confirmed: boolean;
    confirmations: number;
    blockHeight?: number;
  }> {
    try {
      const isTestnet = networkId === 'bitcoin-testnet';
      const apiUrl = isTestnet
        ? `https://mempool.space/testnet/api/tx/${txHash}`
        : `https://mempool.space/api/tx/${txHash}`;

      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch transaction status: ${response.statusText}`);
      }

      const txData = await response.json();
      
      return {
        confirmed: txData.status?.confirmed || false,
        confirmations: txData.status?.confirmations || 0,
        blockHeight: txData.status?.block_height
      };
    } catch (error) {
      console.error('Error fetching transaction status:', error);
      throw new Error(`Failed to fetch transaction status: ${error.message}`);
    }
  }

  /**
   * Validate Bitcoin address
   */
  validateAddress(address: string, networkId: string): boolean {
    try {
      console.log('🔍 Validating Bitcoin address:', { address, networkId });
      
      const network = getBitcoinNetworkById(networkId);
      if (!network) {
        console.log('❌ Network not found for ID:', networkId);
        return false;
      }

      const bitcoinNetwork = network.testnet ? bitcoin.networks.testnet : bitcoin.networks.bitcoin;
      
      // Try to decode the address
      try {
        const script = bitcoin.address.toOutputScript(address, bitcoinNetwork);
        return script && script.length > 0;
      } catch (error) {
        console.log('❌ Address validation failed:', error.message);
        return false;
      }
    } catch (error) {
      console.error('Error validating Bitcoin address:', error);
      return false;
    }
  }

  /**
   * Convert BTC to satoshis
   */
  btcToSatoshis(btc: number): number {
    return Math.floor(btc * 100000000);
  }

  /**
   * Convert satoshis to BTC
   */
  satoshisToBtc(satoshis: number): number {
    return satoshis / 100000000;
  }

  /**
   * Get Bitcoin balance from mempool.space
   */
  async getBitcoinBalance(address: string, networkId: string): Promise<number> {
    try {
      const utxos = await this.fetchUTXOs(address, networkId);
      const totalBalance = utxos.reduce((sum, utxo) => sum + utxo.value, 0);
      return this.satoshisToBtc(totalBalance);
    } catch (error) {
      console.error('Error fetching Bitcoin balance:', error);
      throw new Error(`Failed to fetch Bitcoin balance: ${error.message}`);
    }
  }

  /**
   * Select UTXOs using simple greedy algorithm
   */
  private selectUTXOs(utxos: BitcoinUTXO[], targetAmount: number, feeRate: number): {
    selectedUTXOs: BitcoinUTXO[];
    totalValue: number;
    estimatedFee: number;
  } {
    // Sort UTXOs by value (largest first)
    const sortedUTXOs = [...utxos].sort((a, b) => b.value - a.value);
    
    let selectedUTXOs: BitcoinUTXO[] = [];
    let totalValue = 0;
    
    // Simple greedy selection
    for (const utxo of sortedUTXOs) {
      selectedUTXOs.push(utxo);
      totalValue += utxo.value;
      
      // Estimate transaction size
      const changeValue = totalValue - targetAmount;
      const outputCount = changeValue > 546 ? 2 : 1; // recipient + change (if > dust threshold)
      const estimatedSize = this.estimateTransactionSize(selectedUTXOs.length, outputCount);
      const estimatedFee = estimatedSize * feeRate;
      
      if (totalValue >= targetAmount + estimatedFee) {
        break;
      }
    }
    
    // Final calculation with correct output count
    const changeValue = totalValue - targetAmount;
    const outputCount = changeValue > 546 ? 2 : 1;
    const estimatedSize = this.estimateTransactionSize(selectedUTXOs.length, outputCount);
    const estimatedFee = estimatedSize * feeRate;
    
    return {
      selectedUTXOs,
      totalValue,
      estimatedFee
    };
  }

  /**
   * Estimate transaction size in vbytes
   */
  private estimateTransactionSize(inputCount: number, outputCount: number): number {
    // Base transaction structure
    const versionSize = 4; // version
    const locktimeSize = 4; // locktime
    const baseSize = versionSize + locktimeSize;
    
    // Varint sizes
    const inputCountSize = this.getVarIntSize(inputCount);
    const outputCountSize = this.getVarIntSize(outputCount);
    
    // Input size estimation (P2WPKH - most common)
    // 32 bytes (hash) + 4 bytes (index) + 1 byte (script length) + 4 bytes (sequence) = 41 bytes
    // Witness: 1 byte (witness stack length) + 1 byte (signature length) + 72 bytes (signature) + 1 byte (pubkey length) + 33 bytes (pubkey) = 108 bytes
    // Total input: 41 + 108 = 149 bytes
    const inputSize = inputCount * 149;
    
    // Output size estimation (P2WPKH output)
    // 8 bytes (value) + 1 byte (script length) + 22 bytes (script) = 31 bytes
    const outputSize = outputCount * 31;
    
    // Witness data size (for SegWit transactions)
    const witnessSize = inputCount * 108; // Witness data for each input
    
    // Total size
    const totalSize = baseSize + inputCountSize + outputCountSize + inputSize + outputSize + witnessSize;
    
    // Convert to vbytes (witness data counts as 1/4)
    const nonWitnessSize = baseSize + inputCountSize + outputCountSize + inputSize + outputSize;
    const witnessVBytes = Math.ceil(witnessSize / 4);
    
    return nonWitnessSize + witnessVBytes;
  }

  /**
   * Get varint size for a number
   */
  private getVarIntSize(value: number): number {
    if (value < 0xfd) return 1;
    if (value <= 0xffff) return 3;
    if (value <= 0xffffffff) return 5;
    return 9;
  }

  /**
   * Get change address (simplified - in production, generate new address)
   */
  private getChangeAddress(privateKeyWIF: string, network: bitcoin.Network): string {
    try {
      const keyPair = ECPair.fromWIF(privateKeyWIF, network);
      const { address } = bitcoin.payments.p2wpkh({
        pubkey: Buffer.from(keyPair.publicKey),
        network
      });
      return address!;
    } catch (error) {
      console.error('Error generating change address:', error);
      throw new Error(`Failed to generate change address: ${error.message}`);
    }
  }
}