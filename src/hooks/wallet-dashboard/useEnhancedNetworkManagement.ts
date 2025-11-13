import { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';
import { ALCHEMY_CONFIG } from '@/config/alchemy';
import { BitcoinWalletService } from '@/services/bitcoin/BitcoinWalletService';
import { isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';
import { balanceMonitoringService } from '@/services/BalanceMonitoringService';

/**
 * Enhanced Network Management Hook with MetaMask-style balance monitoring
 * Integrates with the new BalanceMonitoringService for real-time updates
 */
export const useEnhancedNetworkManagement = (wallets: any[]) => {
  // Existing state management
  const [walletNetworks, setWalletNetworks] = useState<Record<string, string>>({});
  const [networkBalances, setNetworkBalances] = useState<Record<string, { balance: string; symbol: string; isLoading: boolean }>>({});
  const [selectedNetwork, setSelectedNetwork] = useState<string>('ethereum');

  /**
   * Get wallet network
   */
  const getWalletNetwork = useCallback((walletId: string): string => {
    return walletNetworks[walletId] || 'ethereum';
  }, [walletNetworks]);

  /**
   * Enhanced balance refresh with monitoring service integration
   */
  const refreshBalanceForNetwork = useCallback(async (walletId: string, networkId: string, wallets: any[]): Promise<{ balance: string; symbol: string } | null> => {
    try {
      const wallet = wallets.find(w => w.id === walletId);
      if (!wallet) {
        console.error('❌ Wallet not found:', walletId);
        return null;
      }

      // Check if we have a cached balance from the monitoring service
      const cachedBalance = balanceMonitoringService.getCachedBalance(walletId, networkId);
      if (cachedBalance) {
        console.log(`✅ Using cached balance for ${wallet.name}: ${cachedBalance}`);
        return {
          balance: cachedBalance,
          symbol: getNetworkSymbol(networkId)
        };
      }

      // If no cached balance, fetch fresh balance
      console.log(`🔄 Fetching fresh balance for ${wallet.name} on ${networkId}`);
      
      let balance: string;
      if (isBitcoinNetwork(networkId)) {
        const bitcoinService = BitcoinWalletService.getInstance();
        const bitcoinBalance = await bitcoinService.fetchBitcoinBalance(wallet.wallet_address, networkId);
        balance = bitcoinBalance.balance.toString();
      } else {
        const rpcUrl = ALCHEMY_CONFIG.getRpcUrl(networkId);
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const etherBalance = await provider.getBalance(wallet.wallet_address);
        balance = ethers.formatEther(etherBalance);
      }

      // Update the monitoring service cache
      const cacheKey = `${walletId}-${networkId}`;
      balanceMonitoringService['balanceCache'].set(cacheKey, {
        balance,
        timestamp: Date.now(),
        networkId,
        walletId
      });

      return {
        balance,
        symbol: getNetworkSymbol(networkId)
      };
    } catch (error) {
      console.error('❌ Failed to refresh balance:', error);
      return {
        balance: '0.0',
        symbol: getNetworkSymbol(networkId)
      };
    }
  }, []);

  /**
   * Enhanced network switch with monitoring service integration
   */
  const handleNetworkSwitch = useCallback(async (walletId: string, networkId: string): Promise<void> => {
    try {
      console.log(`🔄 Switching network for wallet ${walletId} to ${networkId}`);
      
      // Update wallet network state
      setWalletNetworks(prev => ({
        ...prev,
        [walletId]: networkId
      }));

      // Update selected network
      setSelectedNetwork(networkId);

      // Clear balance cache for this wallet/network combination
      const cacheKey = `${walletId}-${networkId}`;
      setNetworkBalances(prev => ({
        ...prev,
        [cacheKey]: { 
          balance: '0.0', 
          symbol: getNetworkSymbol(networkId), 
          isLoading: true 
        }
      }));

      // Fetch fresh balance
      const balanceResult = await refreshBalanceForNetwork(walletId, networkId, wallets);
      if (balanceResult) {
        setNetworkBalances(prev => ({
          ...prev,
          [cacheKey]: { ...balanceResult, isLoading: false }
        }));
      }

      console.log(`✅ Network switched successfully for wallet ${walletId} to ${networkId}`);
    } catch (error) {
      console.error('❌ Failed to switch network:', error);
    }
  }, [refreshBalanceForNetwork]);

  /**
   * Force refresh all balances
   */
  const forceRefreshAllBalances = useCallback(async (): Promise<void> => {
    console.log('🔄 Force refreshing all balances...');
    
    // Clear all balance caches
    setNetworkBalances({});
    
    // Refresh balances for all wallets
    const refreshPromises = wallets.map(wallet => 
      refreshBalanceForNetwork(wallet.id, wallet.network, wallets)
    );
    
    await Promise.all(refreshPromises);
    
    console.log('✅ All balances refreshed');
  }, [wallets, refreshBalanceForNetwork]);

  /**
   * Get network symbol
   */
  const getNetworkSymbol = (networkId: string): string => {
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
      'base-sepolia': 'ETH',
      'bitcoin-mainnet': 'BTC',
      'bitcoin-testnet': 'tBTC'
    };
    return networkMap[networkId] || 'ETH';
  };

  /**
   * Initialize wallet networks when wallets change
   */
  useEffect(() => {
    if (wallets.length > 0 && Object.keys(walletNetworks).length === 0) {
      const initialWalletNetworks: Record<string, string> = {};
      wallets.forEach(wallet => {
        initialWalletNetworks[wallet.id] = wallet.network;
      });
      setWalletNetworks(initialWalletNetworks);
      console.log('🔍 Initialized wallet networks:', initialWalletNetworks);
      
      // Initialize selectedNetwork to the first wallet's network
      if (wallets.length > 0) {
        setSelectedNetwork(wallets[0].network || 'ethereum');
      }
    }
  }, [wallets, walletNetworks]);

  /**
   * Initialize network balances with monitoring service integration
   */
  useEffect(() => {
    if (wallets.length > 0 && selectedNetwork) {
      wallets.forEach(wallet => {
        const cacheKey = `${wallet.id}-${selectedNetwork}`;
        
        // Check if we already have a balance for this wallet/network
        const existingBalance = networkBalances[cacheKey];
        if (existingBalance && !existingBalance.isLoading) {
          return; // Keep existing balance
        }

        // Check monitoring service cache first
        const cachedBalance = balanceMonitoringService.getCachedBalance(wallet.id, selectedNetwork);
        if (cachedBalance) {
          console.log(`✅ Using monitored balance for ${wallet.name}: ${cachedBalance}`);
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: { 
              balance: cachedBalance, 
              symbol: getNetworkSymbol(selectedNetwork), 
              isLoading: false 
            }
          }));
          return;
        }

        // Set loading state and fetch balance
        setNetworkBalances(prev => ({
          ...prev,
          [cacheKey]: { 
            balance: '0.0', 
            symbol: getNetworkSymbol(selectedNetwork), 
            isLoading: true 
          }
        }));

        // Fetch balance asynchronously
        refreshBalanceForNetwork(wallet.id, selectedNetwork, wallets).then(balanceResult => {
          if (balanceResult) {
            setNetworkBalances(prev => ({
              ...prev,
              [cacheKey]: { ...balanceResult, isLoading: false }
            }));
          }
        }).catch(error => {
          console.error('❌ Failed to fetch initial balance:', error);
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: { 
              balance: '0.0', 
              symbol: getNetworkSymbol(selectedNetwork), 
              isLoading: false 
            }
          }));
        });
      });
    }
  }, [wallets, selectedNetwork, refreshBalanceForNetwork]);

  return {
    walletNetworks,
    setWalletNetworks,
    networkBalances,
    setNetworkBalances,
    selectedNetwork,
    setSelectedNetwork,
    getWalletNetwork,
    handleNetworkSwitch,
    refreshBalanceForNetwork,
    forceRefreshAllBalances
  };
};
