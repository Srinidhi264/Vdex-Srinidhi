/**
 * BITCOIN NETWORK MANAGEMENT HOOK - COMPLETELY ISOLATED FROM EVM CODE
 * This hook manages Bitcoin network switching and operations
 */

import { useState, useCallback } from 'react';
import { BitcoinNetworkConfig, getAllBitcoinNetworks, getBitcoinNetworkById } from '../../services/bitcoin/BitcoinNetworks';
import { BitcoinWalletService } from '../../services/bitcoin/BitcoinWalletService';

export interface BitcoinNetworkState {
  selectedNetwork: BitcoinNetworkConfig | null;
  availableNetworks: BitcoinNetworkConfig[];
  walletNetworks: Map<string, string>; // walletId -> networkId
  networkBalances: Map<string, number>; // walletId-networkId -> balance
}

export interface UseBitcoinNetworkManagementReturn {
  // State
  selectedNetwork: BitcoinNetworkConfig | null;
  availableNetworks: BitcoinNetworkConfig[];
  walletNetworks: Map<string, string>;
  networkBalances: Map<string, number>;
  
  // Network operations
  setSelectedNetwork: (network: BitcoinNetworkConfig) => void;
  getWalletNetwork: (walletId: string) => BitcoinNetworkConfig | null;
  handleNetworkSwitch: (walletId: string, networkId: string) => Promise<void>;
  
  // Balance operations
  refreshBalanceForNetwork: (walletId: string, networkId: string) => Promise<void>;
  getBalanceForNetwork: (walletId: string, networkId: string) => number | null;
  
  // Utility functions
  isBitcoinNetwork: (networkId: string) => boolean;
  getNetworkById: (networkId: string) => BitcoinNetworkConfig | null;
  clearNetworkCache: (walletId: string) => void;
}

export const useBitcoinNetworkManagement = (): UseBitcoinNetworkManagementReturn => {
  const [state, setState] = useState<BitcoinNetworkState>({
    selectedNetwork: null,
    availableNetworks: getAllBitcoinNetworks(),
    walletNetworks: new Map(),
    networkBalances: new Map()
  });

  const bitcoinWalletService = BitcoinWalletService.getInstance();

  /**
   * Set selected Bitcoin network
   */
  const setSelectedNetwork = useCallback((network: BitcoinNetworkConfig) => {
    setState(prev => ({
      ...prev,
      selectedNetwork: network
    }));
  }, []);

  /**
   * Get network for specific wallet
   */
  const getWalletNetwork = useCallback((walletId: string): BitcoinNetworkConfig | null => {
    const networkId = state.walletNetworks.get(walletId);
    if (!networkId) return null;
    
    return getBitcoinNetworkById(networkId) || null;
  }, [state.walletNetworks]);

  /**
   * Handle Bitcoin network switch
   */
  const handleNetworkSwitch = useCallback(async (walletId: string, networkId: string) => {
    try {
      const network = getBitcoinNetworkById(networkId);
      if (!network) {
        throw new Error(`Bitcoin network not found: ${networkId}`);
      }

      // Update wallet network preference
      setState(prev => ({
        ...prev,
        walletNetworks: new Map(prev.walletNetworks.set(walletId, networkId))
      }));

      // Clear cached balance for this wallet-network pair
      setState(prev => {
        const newBalances = new Map(prev.networkBalances);
        newBalances.delete(`${walletId}-${networkId}`);
        return {
          ...prev,
          networkBalances: newBalances
        };
      });

      // Immediately fetch new balance
      await refreshBalanceForNetwork(walletId, networkId);

      // Update selected network
      setSelectedNetwork(network);

      console.log(`Switched Bitcoin wallet ${walletId} to ${network.name}`);
    } catch (error) {
      console.error('Bitcoin network switch error:', error);
      throw error;
    }
  }, [setSelectedNetwork]);

  /**
   * Refresh balance for specific wallet-network pair
   */
  const refreshBalanceForNetwork = useCallback(async (walletId: string, networkId: string) => {
    try {
      // This would need wallet address - in real implementation, you'd get this from wallet data
      // For now, we'll simulate the balance fetch
      const network = getBitcoinNetworkById(networkId);
      if (!network) return;

      // In real implementation, you would:
      // 1. Get wallet address from wallet data
      // 2. Call bitcoinWalletService.fetchBitcoinBalance(address, networkId)
      // 3. Update the balance cache
      
      // Simulate balance fetch
      const mockBalance = Math.random() * 0.1; // Random balance for demo
      
      setState(prev => ({
        ...prev,
        networkBalances: new Map(prev.networkBalances.set(`${walletId}-${networkId}`, mockBalance))
      }));

      console.log(`Refreshed Bitcoin balance for wallet ${walletId} on ${network.name}: ${mockBalance} BTC`);
    } catch (error) {
      console.error('Bitcoin balance refresh error:', error);
      throw error;
    }
  }, []);

  /**
   * Get cached balance for wallet-network pair
   */
  const getBalanceForNetwork = useCallback((walletId: string, networkId: string): number | null => {
    return state.networkBalances.get(`${walletId}-${networkId}`) || null;
  }, [state.networkBalances]);

  /**
   * Check if network is Bitcoin
   */
  const isBitcoinNetwork = useCallback((networkId: string): boolean => {
    return bitcoinWalletService.isBitcoinNetwork(networkId);
  }, [bitcoinWalletService]);

  /**
   * Get network by ID
   */
  const getNetworkById = useCallback((networkId: string): BitcoinNetworkConfig | null => {
    return getBitcoinNetworkById(networkId) || null;
  }, []);

  /**
   * Clear network cache for wallet
   */
  const clearNetworkCache = useCallback((walletId: string) => {
    setState(prev => {
      const newBalances = new Map(prev.networkBalances);
      const newWalletNetworks = new Map(prev.walletNetworks);
      
      // Remove all balances for this wallet
      for (const key of newBalances.keys()) {
        if (key.startsWith(`${walletId}-`)) {
          newBalances.delete(key);
        }
      }
      
      // Remove wallet network preference
      newWalletNetworks.delete(walletId);
      
      return {
        ...prev,
        networkBalances: newBalances,
        walletNetworks: newWalletNetworks
      };
    });
  }, []);

  return {
    // State
    selectedNetwork: state.selectedNetwork,
    availableNetworks: state.availableNetworks,
    walletNetworks: state.walletNetworks,
    networkBalances: state.networkBalances,
    
    // Network operations
    setSelectedNetwork,
    getWalletNetwork,
    handleNetworkSwitch,
    
    // Balance operations
    refreshBalanceForNetwork,
    getBalanceForNetwork,
    
    // Utility functions
    isBitcoinNetwork,
    getNetworkById,
    clearNetworkCache
  };
};
