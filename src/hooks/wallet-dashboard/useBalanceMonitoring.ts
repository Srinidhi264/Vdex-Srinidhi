import { useEffect, useCallback, useState } from 'react';
import { balanceMonitoringService } from '@/services/BalanceMonitoringService';

/**
 * Hook for MetaMask-style balance monitoring
 * Integrates with existing wallet dashboard without breaking functionality
 */
export const useBalanceMonitoring = (wallets: any[]) => {
  const [monitoringStatus, setMonitoringStatus] = useState({
    isActive: false,
    monitoredNetworks: [] as string[],
    cacheSize: 0
  });

  /**
   * Start balance monitoring
   */
  const startMonitoring = useCallback(() => {
    if (wallets.length > 0) {
      console.log('🚀 Starting balance monitoring for wallets:', wallets.length);
      balanceMonitoringService.startMonitoring(wallets);
      updateMonitoringStatus();
    }
  }, [wallets]);

  /**
   * Stop balance monitoring
   */
  const stopMonitoring = useCallback(() => {
    console.log('⏹️ Stopping balance monitoring');
    balanceMonitoringService.stopMonitoring();
    updateMonitoringStatus();
  }, []);

  /**
   * Update monitoring status
   */
  const updateMonitoringStatus = useCallback(() => {
    const status = balanceMonitoringService.getMonitoringStatus();
    setMonitoringStatus(status);
  }, []);

  /**
   * Get cached balance for a wallet/network combination
   */
  const getCachedBalance = useCallback((walletId: string, networkId: string): string | null => {
    return balanceMonitoringService.getCachedBalance(walletId, networkId);
  }, []);

  /**
   * Force refresh balance for a specific wallet/network
   */
  const forceRefreshBalance = useCallback(async (wallet: any, networkId: string): Promise<string> => {
    return await balanceMonitoringService.forceRefreshBalance(wallet, networkId);
  }, []);

  /**
   * Clear balance cache
   */
  const clearBalanceCache = useCallback(() => {
    balanceMonitoringService.clearCache();
    updateMonitoringStatus();
  }, [updateMonitoringStatus]);

  /**
   * Auto-start monitoring when wallets are available
   */
  useEffect(() => {
    if (wallets.length > 0) {
      console.log('🔄 Wallets available, starting balance monitoring...');
      startMonitoring();
    } else {
      console.log('⏹️ No wallets available, stopping monitoring...');
      stopMonitoring();
    }

    // Cleanup on unmount
    return () => {
      console.log('🧹 Cleaning up balance monitoring...');
      stopMonitoring();
    };
  }, [wallets.length, startMonitoring, stopMonitoring]);

  /**
   * Update status periodically
   */
  useEffect(() => {
    const interval = setInterval(updateMonitoringStatus, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, [updateMonitoringStatus]);

  return {
    monitoringStatus,
    startMonitoring,
    stopMonitoring,
    getCachedBalance,
    forceRefreshBalance,
    clearBalanceCache,
    updateMonitoringStatus
  };
};
