/**
 * BITCOIN WALLET HOOK - COMPLETELY ISOLATED FROM EVM CODE
 * This hook manages Bitcoin wallet operations
 */

import { useState, useEffect, useCallback } from 'react';
import { BitcoinWalletService } from '../../services/bitcoin/BitcoinWalletService';
import { BitcoinWalletData, BitcoinTransaction, BitcoinBalance } from '../../services/bitcoin/BitcoinWalletService';
import { BitcoinNetworkConfig, getAllBitcoinNetworks } from '../../services/bitcoin/BitcoinNetworks';

export interface UseBitcoinWalletReturn {
  // State
  wallets: BitcoinWalletData[];
  loading: boolean;
  error: string | null;
  
  // Bitcoin-specific operations
  generateBitcoinWallet: (mnemonic: string, networkId: string) => Promise<void>;
  fetchBitcoinBalance: (address: string, networkId: string) => Promise<BitcoinBalance>;
  fetchBitcoinTransactions: (address: string, networkId: string, limit?: number) => Promise<BitcoinTransaction[]>;
  
  // Network operations
  getBitcoinNetworks: () => BitcoinNetworkConfig[];
  isBitcoinNetwork: (networkId: string) => boolean;
  validateBitcoinAddress: (address: string) => boolean;
  
  // Utility functions
  refreshBitcoinWallet: (walletId: string) => Promise<void>;
  refreshAllBitcoinWallets: () => Promise<void>;
}

export const useBitcoinWallet = (): UseBitcoinWalletReturn => {
  const [wallets, setWallets] = useState<BitcoinWalletData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bitcoinWalletService = BitcoinWalletService.getInstance();

  /**
   * Generate new Bitcoin wallet
   */
  const generateBitcoinWallet = useCallback(async (mnemonic: string, networkId: string) => {
    try {
      setLoading(true);
      setError(null);

      const walletData = await bitcoinWalletService.generateBitcoinWallet(mnemonic, networkId);
      
      // Fetch initial balance
      const balance = await bitcoinWalletService.fetchBitcoinBalance(walletData.address, networkId);
      
      // Create wallet data object
      const newWallet: BitcoinWalletData = {
        id: `bitcoin-${Date.now()}`,
        name: walletData.name,
        address: walletData.address,
        network: getAllBitcoinNetworks().find(n => n.id === networkId)!,
        balance,
        transactions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setWallets(prev => [...prev, newWallet]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate Bitcoin wallet');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [bitcoinWalletService]);

  /**
   * Fetch Bitcoin balance
   */
  const fetchBitcoinBalance = useCallback(async (address: string, networkId: string): Promise<BitcoinBalance> => {
    try {
      return await bitcoinWalletService.fetchBitcoinBalance(address, networkId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch Bitcoin balance');
      throw err;
    }
  }, [bitcoinWalletService]);

  /**
   * Fetch Bitcoin transactions
   */
  const fetchBitcoinTransactions = useCallback(async (address: string, networkId: string, limit: number = 50): Promise<BitcoinTransaction[]> => {
    try {
      return await bitcoinWalletService.fetchBitcoinTransactions(address, networkId, limit);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch Bitcoin transactions');
      throw err;
    }
  }, [bitcoinWalletService]);

  /**
   * Get all Bitcoin networks
   */
  const getBitcoinNetworks = useCallback((): BitcoinNetworkConfig[] => {
    return bitcoinWalletService.getAllBitcoinNetworks();
  }, [bitcoinWalletService]);

  /**
   * Check if network is Bitcoin
   */
  const isBitcoinNetwork = useCallback((networkId: string): boolean => {
    return bitcoinWalletService.isBitcoinNetwork(networkId);
  }, [bitcoinWalletService]);

  /**
   * Validate Bitcoin address
   */
  const validateBitcoinAddress = useCallback((address: string): boolean => {
    return bitcoinWalletService.validateBitcoinAddress(address);
  }, [bitcoinWalletService]);

  /**
   * Refresh specific Bitcoin wallet
   */
  const refreshBitcoinWallet = useCallback(async (walletId: string) => {
    try {
      setLoading(true);
      setError(null);

      const wallet = wallets.find(w => w.id === walletId);
      if (!wallet) {
        throw new Error('Wallet not found');
      }

      // Fetch updated balance
      const balance = await bitcoinWalletService.fetchBitcoinBalance(wallet.address, wallet.network.id);
      
      // Fetch recent transactions
      const transactions = await bitcoinWalletService.fetchBitcoinTransactions(wallet.address, wallet.network.id, 20);

      // Update wallet
      setWallets(prev => prev.map(w => 
        w.id === walletId 
          ? { ...w, balance, transactions, updatedAt: new Date().toISOString() }
          : w
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh Bitcoin wallet');
    } finally {
      setLoading(false);
    }
  }, [wallets, bitcoinWalletService]);

  /**
   * Refresh all Bitcoin wallets
   */
  const refreshAllBitcoinWallets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const refreshPromises = wallets.map(async (wallet) => {
        try {
          const balance = await bitcoinWalletService.fetchBitcoinBalance(wallet.address, wallet.network.id);
          const transactions = await bitcoinWalletService.fetchBitcoinTransactions(wallet.address, wallet.network.id, 20);
          
          return {
            ...wallet,
            balance,
            transactions,
            updatedAt: new Date().toISOString()
          };
        } catch (err) {
          console.error(`Failed to refresh wallet ${wallet.id}:`, err);
          return wallet; // Return unchanged wallet on error
        }
      });

      const updatedWallets = await Promise.all(refreshPromises);
      setWallets(updatedWallets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh Bitcoin wallets');
    } finally {
      setLoading(false);
    }
  }, [wallets, bitcoinWalletService]);

  /**
   * Auto-refresh wallets every 30 seconds
   */
  useEffect(() => {
    if (wallets.length === 0) return;

    const interval = setInterval(() => {
      refreshAllBitcoinWallets();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [wallets.length, refreshAllBitcoinWallets]);

  return {
    // State
    wallets,
    loading,
    error,
    
    // Bitcoin-specific operations
    generateBitcoinWallet,
    fetchBitcoinBalance,
    fetchBitcoinTransactions,
    
    // Network operations
    getBitcoinNetworks,
    isBitcoinNetwork,
    validateBitcoinAddress,
    
    // Utility functions
    refreshBitcoinWallet,
    refreshAllBitcoinWallets
  };
};
