/**
 * BITCOIN SEND TRANSACTION HOOK
 * Handles real Bitcoin transaction sending using bitcoinjs-lib
 */

import { useState, useCallback } from 'react';
import { BitcoinWalletService } from '@/services/bitcoin/BitcoinWalletService';
import { BitcoinTransactionService } from '@/services/bitcoin/BitcoinTransactionService';
import { useToast } from '@/components/ui/use-toast';

export interface BitcoinSendData {
  to: string;
  amount: string;
  feeRate: number; // sat/
  network: string;
}

export interface BitcoinSendProgress {
  step: 'idle' | 'validating' | 'fetching_utxos' | 'creating_tx' | 'signing' | 'broadcasting' | 'confirmed' | 'error';
  message: string;
  txHash?: string;
  estimatedFee?: number;
  totalCost?: number;
}

export const useBitcoinSendTransaction = () => {
  const [sendData, setSendData] = useState<BitcoinSendData>({
    to: '',
    amount: '',
    feeRate: 50, // Default fee rate in sat/vB - Increased for better relay acceptance
    network: 'bitcoin-mainnet'
  });

  const [sendProgress, setSendProgress] = useState<BitcoinSendProgress>({
    step: 'idle',
    message: ''
  });

  const { toast } = useToast();
  const bitcoinService = BitcoinWalletService.getInstance();
  const bitcoinTxService = BitcoinTransactionService.getInstance();

  /**
   * Validate Bitcoin address
   */
  const validateBitcoinAddress = useCallback((address: string, networkId?: string): boolean => {
    const network = networkId || sendData.network;
    return bitcoinTxService.validateAddress(address, network);
  }, [bitcoinTxService, sendData.network]);

  /**
   * Validate send amount
   */
  const validateAmount = useCallback((amount: string, balance: number): boolean => {
    const numAmount = parseFloat(amount);
    
    if (isNaN(numAmount) || numAmount <= 0) {
      return false;
    }
    
    // Convert BTC to satoshis for comparison
    const amountSatoshis = bitcoinTxService.btcToSatoshis(numAmount);
    const balanceSatoshis = bitcoinTxService.btcToSatoshis(balance);
    
    // We'll check if we have enough funds after fetching UTXOs
    return amountSatoshis > 0 && amountSatoshis <= balanceSatoshis;
  }, [bitcoinTxService]);

  /**
   * Get suggested Bitcoin fee rates
   */
  const getSuggestedFeeRates = useCallback(async (networkId: string): Promise<{slow: number, medium: number, fast: number}> => {
    try {
      return await bitcoinTxService.getFeeEstimates(networkId);
    } catch (error) {
      console.error('Error getting suggested fee rates:', error);
      return { slow: 1, medium: 10, fast: 20 };
    }
  }, [bitcoinTxService]);

  /**
   * Send Bitcoin transaction (simplified implementation using bitcoin-transaction library)
   */
  const sendBitcoinTransaction = useCallback(async (
    walletId: string,
    walletAddress: string,
    privateKeyWIF: string
  ): Promise<string> => {
    try {
      setSendProgress({
        step: 'validating',
        message: 'Validating transaction parameters...'
      });

      // Validate inputs
      if (!validateBitcoinAddress(sendData.to, sendData.network)) {
        throw new Error('Invalid Bitcoin address');
      }

      const amountBTC = parseFloat(sendData.amount);
      if (isNaN(amountBTC) || amountBTC <= 0) {
        throw new Error('Invalid amount');
      }

      setSendProgress({
        step: 'fetching_utxos',
        message: 'Checking wallet balance...'
      });

      // Check wallet balance using the simplified service
      const balance = await bitcoinTxService.getBitcoinBalance(walletAddress, sendData.network);
      console.log('🔍 Wallet balance:', balance);
      
      if (balance <= 0) {
        throw new Error('No Bitcoin funds available for this address. Please ensure the address has received Bitcoin transactions and wait for confirmations before attempting to send.');
      }

      setSendProgress({
        step: 'creating_tx',
        message: 'Creating and sending transaction...'
      });

      // Use the simplified sendBitcoinTransaction method directly with fee rate
      const txHash = await bitcoinTxService.sendBitcoinTransaction(
        walletAddress,
        sendData.to,
        amountBTC,
        privateKeyWIF,
        sendData.network,
        sendData.feeRate
      );

      setSendProgress({
        step: 'confirmed',
        message: 'Transaction sent successfully!',
        txHash: txHash
      });

      toast({
        title: "Bitcoin Transaction Sent",
        description: `Successfully sent ${sendData.amount} BTC to ${sendData.to}. TX: ${txHash.slice(0, 10)}...`,
      });

      return txHash;
    } catch (error) {
      setSendProgress({
        step: 'error',
        message: error instanceof Error ? error.message : 'Transaction failed'
      });

      toast({
        title: "Transaction Failed",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive"
      });

      throw error;
    }
  }, [sendData, validateBitcoinAddress, bitcoinTxService, toast]);

  /**
   * Reset send data
   */
  const resetSendData = useCallback(() => {
    setSendData({
      to: '',
      amount: '',
      feeRate: 50,
      network: 'bitcoin-mainnet'
    });
    setSendProgress({
      step: 'idle',
      message: ''
    });
  }, []);

  return {
    sendData,
    setSendData,
    sendProgress,
    sendBitcoinTransaction,
    resetSendData,
    validateBitcoinAddress,
    validateAmount,
    getSuggestedFeeRates
  };
};
