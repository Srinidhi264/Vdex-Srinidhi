import { useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { ALCHEMY_CONFIG, GAS_SETTINGS } from '@/config/alchemy';
import { useToast } from '@/components/ui/use-toast';
import { isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';
import { useBitcoinSendTransaction } from './useBitcoinSendTransaction';

interface SendData {
  to: string;
  amount: string;
  network: string;
  token: string;
  gasSpeed: 'slow' | 'medium' | 'fast';
  gasPrice: string;
  gasLimit: string;
}

interface SendProgress {
  isSending: boolean;
  status: 'pending' | 'submitted' | 'confirmed' | 'failed';
  hash: string;
  message: string;
}

interface UseSendTransactionReturn {
  sendData: SendData;
  setSendData: React.Dispatch<React.SetStateAction<SendData>>;
  sendProgress: SendProgress;
  sendTransaction: (wallet: any) => Promise<void>;
  resetSendData: () => void;
  getSuggestedGasPrice: (speed: string, networkId?: string) => string;
}

export const useSendTransaction = (): UseSendTransactionReturn => {
  // EXACT SAME STATE AS ORIGINAL (lines 102-125)
  const [sendData, setSendData] = useState<SendData>({
    to: '',
    amount: '',
    network: 'ethereum',
    token: 'native',
    gasSpeed: 'medium',
    gasPrice: '25',
    gasLimit: '21000'
  });

  const [sendProgress, setSendProgress] = useState<SendProgress>({
    isSending: false,
    status: 'pending',
    hash: '',
    message: ''
  });

  const { toast: showToast } = useToast();
  
  // Bitcoin send transaction hook
  const bitcoinSendHook = useBitcoinSendTransaction();

  // EXACT SAME FUNCTION AS ORIGINAL (lines 1117-1143)
  const getSuggestedGasPrice = useCallback((speed: string, networkId: string = 'ethereum') => {
    const networkGasSettings = GAS_SETTINGS[networkId as keyof typeof GAS_SETTINGS];
    
    if (!networkGasSettings) {
      // Fallback to Ethereum defaults if network not found
      switch (speed) {
        case 'slow': return '15';
        case 'medium': return '25';
        case 'fast': return '40';
        default: return '25';
      }
    }

    const speedSettings = networkGasSettings[speed as keyof typeof networkGasSettings] as any;
    
    // Handle different gas fee structures
    if ('gasPrice' in speedSettings) {
      // Legacy gas price (BSC)
      return speedSettings.gasPrice;
    } else if ('maxFeePerGas' in speedSettings) {
      // EIP-1559 (Ethereum, Polygon, Arbitrum)
      return speedSettings.maxFeePerGas;
    }
    
    // Fallback
    return '25';
  }, []);

  // EXACT SAME FUNCTION AS ORIGINAL (lines 802-1020)
  const sendTransaction = useCallback(async (wallet: any) => {
    console.log('🔍 Send Data:', sendData);
    console.log('🔍 Selected Wallet:', wallet);
    
    if (!sendData.to || sendData.to.trim() === '') {
      showToast({
        title: "Invalid Address",
        description: "Please enter a valid recipient address",
        variant: "destructive"
      });
      return;
    }
    
    // Validate address format based on network
    // Determine the correct network ID for Bitcoin wallets
    const baseNetworkId = sendData.network || wallet.network || 'ethereum';
    const networkId = wallet?.network?.includes('bitcoin') 
      ? (wallet.wallet_address?.startsWith('tb1') ? 'bitcoin-testnet' : 'bitcoin-mainnet')
      : baseNetworkId;
    
    console.log(`🔍 Address validation debug:`, {
      address: sendData.to,
      networkId,
      isBitcoinNetwork: isBitcoinNetwork(networkId),
      walletNetwork: wallet.network
    });
    
    if (isBitcoinNetwork(networkId)) {
      // Validate Bitcoin address
      const isValidBitcoin = bitcoinSendHook.validateBitcoinAddress(sendData.to, networkId);
      console.log(`₿ Bitcoin address validation result:`, isValidBitcoin);
      
      if (!isValidBitcoin) {
        showToast({
          title: "Invalid Bitcoin Address",
          description: "Please enter a valid Bitcoin address (starts with 1, 3, bc1, or tb1)",
          variant: "destructive"
        });
        return;
      }
    } else {
      // Validate Ethereum address format
      const isValidEthereum = sendData.to.startsWith('0x') && sendData.to.length === 42;
      console.log(`🔗 Ethereum address validation result:`, isValidEthereum);
      
      if (!isValidEthereum) {
        showToast({
          title: "Invalid Address Format",
          description: "Please enter a valid Ethereum address (0x followed by 40 characters)",
          variant: "destructive"
        });
        return;
      }
    }
    
    if (!sendData.amount || parseFloat(sendData.amount) <= 0) {
      showToast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0",
        variant: "destructive"
      });
      return;
    }
    
    if (!wallet) {
      showToast({
        title: "No Wallet Selected",
        description: "Please select a wallet to send from",
        variant: "destructive"
      });
      return;
    }

    try {
      // Determine the correct network ID for Bitcoin wallets
      const baseNetworkId = sendData.network || wallet.network || 'ethereum';
      const networkId = wallet?.network?.includes('bitcoin') 
        ? (wallet.wallet_address?.startsWith('tb1') ? 'bitcoin-testnet' : 'bitcoin-mainnet')
        : baseNetworkId;
      
      // Handle Bitcoin transactions
      if (isBitcoinNetwork(networkId)) {
        setSendProgress({
          isSending: true,
          status: 'pending',
          hash: '',
          message: 'Preparing Bitcoin transaction...'
        });

        // Update Bitcoin send data
        bitcoinSendHook.setSendData({
          to: sendData.to,
          amount: sendData.amount,
          feeRate: parseInt(sendData.gasPrice) || 50,
          network: networkId
        });

        // Debug wallet structure
        console.log('🔍 Wallet object structure:', {
          wallet: wallet,
          privateKey: wallet.privateKey,
          private_key: wallet.private_key,
          private_keys: wallet.private_keys,
          allKeys: Object.keys(wallet)
        });

        // Use the already-decoded private key from walletService
        const decryptedPrivateKey = wallet.privateKey;
        console.log('🔍 Using pre-decoded private key from walletService:', decryptedPrivateKey ? 'YES' : 'NO');
        console.log('🔍 Private key details:', {
          decryptedPrivateKey: decryptedPrivateKey ? `${decryptedPrivateKey.substring(0, 10)}...` : 'undefined',
          decryptedPrivateKeyFull: decryptedPrivateKey,
          decryptedPrivateKeyType: typeof decryptedPrivateKey,
          decryptedPrivateKeyLength: decryptedPrivateKey ? decryptedPrivateKey.length : 'N/A'
        });
        
        if (!decryptedPrivateKey) {
          throw new Error('Private key not found in wallet data. Available keys: ' + Object.keys(wallet).join(', '));
        }
        
        // Send Bitcoin transaction
        const txHash = await bitcoinSendHook.sendBitcoinTransaction(
          wallet.id,
          wallet.wallet_address,
          decryptedPrivateKey
        );

        setSendProgress({
          isSending: false,
          status: 'confirmed',
          hash: txHash,
          message: 'Bitcoin transaction confirmed!'
        });

        return;
      }
      
      // Handle EVM transactions (existing logic)
      const rpcUrl = ALCHEMY_CONFIG.getRpcUrl(networkId);
      
      // Create provider with retry configuration
      const provider = new ethers.JsonRpcProvider(rpcUrl, undefined, {
        staticNetwork: true,
        polling: false
      });

      // We expect generated wallets to have a privateKey available in DB payload
      const encryptedPrivateKey: string | undefined = wallet.privateKey || wallet.private_key || wallet.private_keys?.main;
      if (!encryptedPrivateKey) {
        showToast({
          title: "Missing Private Key",
          description: "Cannot send from this generated wallet because the private key is unavailable.",
          variant: "destructive"
        });
        return;
      }

      // Use the already-decoded private key from walletService
      const privateKey = wallet.privateKey;
      console.log('🔍 Using pre-decoded EVM private key from walletService:', privateKey ? 'YES' : 'NO');
      const signer = new ethers.Wallet(privateKey, provider);

      // Check balance before sending
      console.log('🔍 Selected Wallet Object:', wallet);
      console.log('🔍 Wallet Address Properties:', {
        wallet_address: wallet.wallet_address,
        address: wallet.address,
        allKeys: Object.keys(wallet)
      });
      
      const walletAddress = wallet.wallet_address || wallet.address;
      if (!walletAddress) {
        showToast({
          title: "Invalid Wallet",
          description: "Selected wallet has no valid address",
          variant: "destructive"
        });
        return;
      }
      
      const currentBalance = await provider.getBalance(walletAddress);
      const valueWei = ethers.parseEther(sendData.amount);
      
      // Get network-specific gas settings
      const networkGasSettings = GAS_SETTINGS[networkId as keyof typeof GAS_SETTINGS];
      
      let gasConfig: any = {};
      
      if (networkGasSettings) {
        const speedSettings = networkGasSettings[sendData.gasSpeed as keyof typeof networkGasSettings] as any;
        
        if ('gasPrice' in speedSettings) {
          // Legacy gas price (BSC)
          gasConfig.gasPrice = ethers.parseUnits(speedSettings.gasPrice, 'wei');
        } else if ('maxFeePerGas' in speedSettings) {
          // EIP-1559 (Ethereum, Polygon, Arbitrum)
          gasConfig.maxFeePerGas = ethers.parseUnits(speedSettings.maxFeePerGas, 'gwei');
          gasConfig.maxPriorityFeePerGas = ethers.parseUnits(speedSettings.maxPriorityFeePerGas, 'gwei');
        }
      } else {
        // Fallback to legacy gas price
        const gasPrice = sendData.gasPrice ? sendData.gasPrice : getSuggestedGasPrice(sendData.gasSpeed, networkId);
        gasConfig.gasPrice = ethers.parseUnits(gasPrice, 'gwei');
      }
      
      const gasLimit = BigInt(sendData.gasLimit || '21000');
      
      // Calculate total cost based on gas structure
      let totalCost: bigint;
      if (gasConfig.gasPrice) {
        totalCost = valueWei + (gasConfig.gasPrice * gasLimit);
      } else {
        // For EIP-1559, use maxFeePerGas for cost calculation
        totalCost = valueWei + (gasConfig.maxFeePerGas * gasLimit);
      }
      
      // Get the correct network symbol for the error message
      const getNetworkSymbol = (networkId: string) => {
        const networkMap: Record<string, string> = {
          'ethereum': 'ETH',
          'ethereum-sepolia': 'ETH',
          'ethereum-goerli': 'ETH',
          'polygon': 'MATIC',
          'polygon-amoy': 'MATIC',
          'bsc': 'BNB',
          'bsc-testnet': 'tBNB',
          'arbitrum': 'ETH',
          'arbitrum-sepolia': 'ETH',
          'optimism': 'ETH',
          'optimism-sepolia': 'ETH',
          'base': 'ETH',
          'base-sepolia': 'ETH'
        };
        return networkMap[networkId] || 'ETH';
      };
      
      const networkSymbol = getNetworkSymbol(networkId);
      
      console.log('🔍 Balance Check:', {
        walletAddress: walletAddress,
        currentBalance: ethers.formatEther(currentBalance),
        currentBalanceWei: currentBalance.toString(),
        amount: sendData.amount,
        amountWei: valueWei.toString(),
        network: networkId,
        gasConfig: gasConfig,
        gasLimit: gasLimit.toString(),
        totalCost: ethers.formatEther(totalCost),
        totalCostWei: totalCost.toString(),
        hasEnoughFunds: currentBalance >= totalCost,
        networkSymbol: networkSymbol,
        balanceInNativeToken: `${ethers.formatEther(currentBalance)} ${networkSymbol}`,
        amountInNativeToken: `${sendData.amount} ${networkSymbol}`,
        totalCostInNativeToken: `${ethers.formatEther(totalCost)} ${networkSymbol}`
      });
      
      if (currentBalance < totalCost) {
        showToast({
          title: "Insufficient Funds",
          description: `Need ${ethers.formatEther(totalCost)} ${networkSymbol}, but have ${ethers.formatEther(currentBalance)} ${networkSymbol}`,
          variant: "destructive"
        });
        return;
      }
      const txRequest: any = {
        to: sendData.to,
        value: valueWei,
        gasLimit: gasLimit,
        ...gasConfig // Spread the gas configuration (gasPrice OR maxFeePerGas + maxPriorityFeePerGas)
      };

      // Show pending state in modal
      setSendProgress({
        isSending: true,
        status: 'pending',
        hash: '',
        message: 'Preparing transaction...'
      });

      const tx = await signer.sendTransaction(txRequest);
      
      // Update to submitted state
      setSendProgress({
        isSending: true,
        status: 'submitted',
        hash: tx.hash,
        message: `Transaction submitted! Hash: ${tx.hash.slice(0, 10)}...`
      });

      const receipt = await tx.wait();

      if (Number(receipt?.status) === 1) {
        // Update to confirmed state
        setSendProgress({
          isSending: true,
          status: 'confirmed',
          hash: tx.hash,
          message: `Transaction confirmed in block ${receipt.blockNumber}!`
        });
        
        showToast({
          title: "Transaction Successful! 🎉",
          description: `Transaction confirmed in block ${receipt.blockNumber}`,
        });
      } else {
        setSendProgress({
          isSending: true,
          status: 'failed',
          hash: tx.hash,
          message: 'Transaction failed - it was reverted'
        });
      }
    } catch (error: any) {
      console.error('Send tx error:', error);
      setSendProgress({
        isSending: true,
        status: 'failed',
        hash: '',
        message: `Transaction failed: ${error?.message || 'Unknown error'}`
      });
      
      showToast({
        title: "Transaction Failed",
        description: error?.message || 'Unknown error occurred',
        variant: "destructive"
      });
    }
  }, [sendData, showToast, getSuggestedGasPrice]);

  const resetSendData = useCallback(() => {
    setSendData({
      to: '',
      amount: '',
      network: 'ethereum',
      token: 'native',
      gasSpeed: 'medium',
      gasPrice: '25',
      gasLimit: '21000'
    });
    setSendProgress({
      isSending: false,
      status: 'pending',
      hash: '',
      message: ''
    });
  }, []);

  return {
    sendData,
    setSendData,
    sendProgress,
    sendTransaction,
    resetSendData,
    getSuggestedGasPrice
  };
};
