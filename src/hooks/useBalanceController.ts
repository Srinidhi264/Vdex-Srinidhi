import { useEffect, useState, useCallback } from 'react';
import { getBalanceControllerService } from '@/services/BalanceControllerService';
import { toast } from 'sonner';

// Types
interface BalanceUpdate {
  walletId: string;
  networkId: string;
  balance: string;
  balanceFormatted: string;
  symbol: string;
  timestamp: string;
}

interface BalanceError {
  walletId: string;
  error: string;
}

interface UseBalanceControllerReturn {
  addWallet: (walletId: string, walletAddress: string, networkId: string) => void;
  removeWallet: (walletId: string) => void;
  refreshWalletBalance: (walletId: string) => void;
  refreshNetworkBalances: (networkId: string) => void;
  refreshAllBalances: () => void;
  getStatus: () => any;
  isConnected: boolean;
}

// ✅ React Hook for Balance Controller Integration
export const useBalanceController = (): UseBalanceControllerReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const balanceController = getBalanceControllerService();

  useEffect(() => {
    // ✅ Setup event listeners
    const handleBalanceUpdate = (data: BalanceUpdate) => {
      console.log('Balance update received:', data);
      
      // Show toast for significant balance changes
      toast.success(
        `Balance updated: ${data.balanceFormatted} ${data.symbol}`,
        {
          description: `Wallet ${data.walletId} on ${data.networkId}`,
          duration: 3000
        }
      );
    };

    const handleBalanceError = (data: BalanceError) => {
      console.error('Balance error:', data);
      
      toast.error(
        `Failed to fetch balance`,
        {
          description: `Wallet ${data.walletId}: ${data.error}`,
          duration: 5000
        }
      );
    };

    // Register event handlers
    balanceController.on('balance_update', handleBalanceUpdate);
    balanceController.on('balance_error', handleBalanceError);

    setIsConnected(true);

    // Cleanup
    return () => {
      balanceController.off('balance_update', handleBalanceUpdate);
      balanceController.off('balance_error', handleBalanceError);
    };
  }, [balanceController]);

  // ✅ Add wallet to monitoring
  const addWallet = useCallback((walletId: string, walletAddress: string, networkId: string) => {
    balanceController.addWallet(walletId, walletAddress, networkId);
  }, [balanceController]);

  // ✅ Remove wallet from monitoring
  const removeWallet = useCallback((walletId: string) => {
    balanceController.removeWallet(walletId);
  }, [balanceController]);

  // ✅ Refresh specific wallet balance
  const refreshWalletBalance = useCallback((walletId: string) => {
    balanceController.fetchWalletBalance(walletId);
  }, [balanceController]);

  // ✅ Refresh all balances for a network
  const refreshNetworkBalances = useCallback((networkId: string) => {
    balanceController.refreshNetworkBalances(networkId);
  }, [balanceController]);

  // ✅ Refresh all balances
  const refreshAllBalances = useCallback(() => {
    balanceController.refreshAllBalances();
  }, [balanceController]);

  // ✅ Get service status
  const getStatus = useCallback(() => {
    return balanceController.getStatus();
  }, [balanceController]);

  return {
    addWallet,
    removeWallet,
    refreshWalletBalance,
    refreshNetworkBalances,
    refreshAllBalances,
    getStatus,
    isConnected
  };
};

// ✅ Hook for specific wallet monitoring
export const useWalletBalance = (
  walletId: string, 
  walletAddress: string, 
  networkId: string
) => {
  const [balance, setBalance] = useState<string>('0');
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const balanceController = getBalanceControllerService();

  useEffect(() => {
    if (!walletId || !walletAddress || !networkId) {
      return;
    }

    // Add wallet to monitoring
    balanceController.addWallet(walletId, walletAddress, networkId);

    // Listen for balance updates for this specific wallet
    const handleBalanceUpdate = (data: BalanceUpdate) => {
      if (data.walletId === walletId) {
        setBalance(data.balanceFormatted);
        setLastUpdated(data.timestamp);
        setIsLoading(false);
      }
    };

    const handleBalanceError = (data: BalanceError) => {
      if (data.walletId === walletId) {
        setIsLoading(false);
      }
    };

    balanceController.on('balance_update', handleBalanceUpdate);
    balanceController.on('balance_error', handleBalanceError);

    // Initial balance fetch
    setIsLoading(true);
    balanceController.fetchWalletBalance(walletId);

    // Cleanup
    return () => {
      balanceController.off('balance_update', handleBalanceUpdate);
      balanceController.off('balance_error', handleBalanceError);
      balanceController.removeWallet(walletId);
    };
  }, [walletId, walletAddress, networkId, balanceController]);

  const refreshBalance = useCallback(() => {
    setIsLoading(true);
    balanceController.fetchWalletBalance(walletId);
  }, [walletId, balanceController]);

  return {
    balance,
    isLoading,
    lastUpdated,
    refreshBalance
  };
};
