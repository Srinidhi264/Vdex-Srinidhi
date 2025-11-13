import { useState, useEffect, useCallback } from 'react';
import { AlchemyWebSocketService } from '@/services/AlchemyWebSocketService';
import { AlchemyWalletService } from '@/services/alchemy.browser';
import { BitcoinWalletService } from '@/services/bitcoin/BitcoinWalletService';
import { isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';

interface RealtimeWalletData {
  balance: string;
  symbol: string;
  network: string;
  address: string;
  transactionCount?: number;
  walletAge?: {
    isNewWallet: boolean;
    firstTransactionDate?: string;
    daysSinceFirstTransaction?: number;
  };
  isBitcoin: boolean;
  lastUpdated: Date;
}

interface UseRealtimeWalletDataReturn {
  realtimeData: RealtimeWalletData | null;
  isConnected: boolean;
  isFetching: boolean;
  error: string | null;
  startMonitoring: (address: string, networkId: string) => void;
  stopMonitoring: () => void;
  refreshData: () => Promise<void>;
}

export const useRealtimeWalletData = (): UseRealtimeWalletDataReturn => {
  const [realtimeData, setRealtimeData] = useState<RealtimeWalletData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentAddress, setCurrentAddress] = useState<string | null>(null);
  const [currentNetwork, setCurrentNetwork] = useState<string | null>(null);

  const websocketService = new AlchemyWebSocketService();
  const alchemyService = new AlchemyWalletService();

  // Fetch wallet data
  const fetchWalletData = useCallback(async (address: string, networkId: string) => {
    setIsFetching(true);
    setError(null);

    try {
      if (isBitcoinNetwork(networkId)) {
        // For Bitcoin networks
        const bitcoinService = BitcoinWalletService.getInstance();
        const balance = await bitcoinService.fetchBitcoinBalance(address, networkId);
        
        const data: RealtimeWalletData = {
          balance: balance.balance.toString(),
          symbol: 'BTC',
          network: networkId,
          address,
          isBitcoin: true,
          lastUpdated: new Date()
        };
        
        setRealtimeData(data);
      } else {
        // For EVM networks
        const networkName = networkId.replace('-sepolia', '').replace('-testnet', '');
        const walletData = await alchemyService.fetchWalletData(address, networkName);
        
        if (walletData.error) {
          throw new Error(walletData.message);
        }
        
        const data: RealtimeWalletData = {
          balance: walletData.balance,
          symbol: walletData.symbol,
          network: networkId,
          address,
          transactionCount: walletData.transactionCount,
          walletAge: walletData.walletAge,
          isBitcoin: false,
          lastUpdated: new Date()
        };
        
        setRealtimeData(data);
      }
    } catch (err) {
      console.error('Failed to fetch wallet data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch wallet data');
    } finally {
      setIsFetching(false);
    }
  }, []);

  // Start monitoring
  const startMonitoring = useCallback((address: string, networkId: string) => {
    console.log('🔄 Starting real-time monitoring for:', { address, networkId });
    
    setCurrentAddress(address);
    setCurrentNetwork(networkId);
    setError(null);
    
    // Initial data fetch
    fetchWalletData(address, networkId);
    
    // Start WebSocket monitoring for EVM networks
    if (!isBitcoinNetwork(networkId)) {
      websocketService.subscribeToNetwork(networkId, [address]);
      
      // Listen for new block events
      const handleNewBlock = (blockData: any) => {
        console.log('📡 New block detected:', blockData);
        fetchWalletData(address, networkId);
      };
      
      websocketService.on('new_block', handleNewBlock);
      setIsConnected(true);
    } else {
      // For Bitcoin, use polling instead of WebSocket
      const pollInterval = setInterval(() => {
        fetchWalletData(address, networkId);
      }, 30000); // Poll every 30 seconds
      
      // Store interval for cleanup
      (window as any).bitcoinPollInterval = pollInterval;
      setIsConnected(true);
    }
  }, [fetchWalletData, websocketService]);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    console.log('🛑 Stopping real-time monitoring');
    
    if (currentNetwork && !isBitcoinNetwork(currentNetwork)) {
      websocketService.unsubscribeFromNetwork(currentNetwork);
    } else if ((window as any).bitcoinPollInterval) {
      clearInterval((window as any).bitcoinPollInterval);
      (window as any).bitcoinPollInterval = null;
    }
    
    setCurrentAddress(null);
    setCurrentNetwork(null);
    setIsConnected(false);
    setRealtimeData(null);
  }, [currentNetwork, websocketService]);

  // Refresh data manually
  const refreshData = useCallback(async () => {
    if (currentAddress && currentNetwork) {
      await fetchWalletData(currentAddress, currentNetwork);
    }
  }, [currentAddress, currentNetwork, fetchWalletData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMonitoring();
    };
  }, [stopMonitoring]);

  return {
    realtimeData,
    isConnected,
    isFetching,
    error,
    startMonitoring,
    stopMonitoring,
    refreshData
  };
};
