import React from 'react';
import { useBalanceMonitoring } from '@/hooks/wallet-dashboard/useBalanceMonitoring';
import { useEnhancedNetworkManagement } from '@/hooks/wallet-dashboard/useEnhancedNetworkManagement';
import { BalanceMonitoringPanel } from '@/components/wallet-dashboard/BalanceMonitoringPanel';

/**
 * Example integration of MetaMask-style balance monitoring
 * This shows how to integrate the new system with existing wallet dashboard
 */
export const BalanceMonitoringIntegration: React.FC<{ wallets: any[] }> = ({ wallets }) => {
  // Use the enhanced network management hook
  const {
    walletNetworks,
    networkBalances,
    selectedNetwork,
    handleNetworkSwitch,
    refreshBalanceForNetwork,
    forceRefreshAllBalances
  } = useEnhancedNetworkManagement(wallets);

  // Use the balance monitoring hook
  const {
    monitoringStatus,
    startMonitoring,
    stopMonitoring,
    getCachedBalance,
    forceRefreshBalance,
    clearBalanceCache
  } = useBalanceMonitoring(wallets);

  return (
    <div className="space-y-6">
      {/* Balance Monitoring Panel */}
      <BalanceMonitoringPanel
        monitoringStatus={monitoringStatus}
        onStartMonitoring={startMonitoring}
        onStopMonitoring={stopMonitoring}
        onForceRefresh={forceRefreshAllBalances}
        onClearCache={clearBalanceCache}
      />

      {/* Example Usage */}
      <div className="vdex-card p-6">
        <h3 className="text-white font-semibold mb-4">Integration Example</h3>
        
        <div className="space-y-4">
          <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
            <h4 className="text-white font-medium mb-2">Current Status</h4>
            <div className="text-sm text-[#B3B3B3] space-y-1">
              <p>• Monitoring: {monitoringStatus.isActive ? 'Active' : 'Inactive'}</p>
              <p>• Networks: {monitoringStatus.monitoredNetworks.join(', ') || 'None'}</p>
              <p>• Cached Balances: {monitoringStatus.cacheSize}</p>
              <p>• Selected Network: {selectedNetwork}</p>
            </div>
          </div>

          <div className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg">
            <h4 className="text-white font-medium mb-2">Wallet Balances</h4>
            <div className="space-y-2">
              {wallets.map(wallet => {
                const cacheKey = `${wallet.id}-${selectedNetwork}`;
                const balance = networkBalances[cacheKey];
                const cachedBalance = getCachedBalance(wallet.id, selectedNetwork);
                
                return (
                  <div key={wallet.id} className="flex items-center justify-between text-sm">
                    <span className="text-white">{wallet.name}</span>
                    <div className="text-right">
                      <div className="text-white">
                        {balance?.balance || cachedBalance || '0.0'} {balance?.symbol || 'ETH'}
                      </div>
                      <div className="text-[#B3B3B3] text-xs">
                        {balance?.isLoading ? 'Loading...' : 'Ready'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <h4 className="text-blue-400 font-medium mb-2">MetaMask-style Features</h4>
            <div className="text-blue-300 text-sm space-y-1">
              <p>• Real-time balance updates every 20 seconds (EVM) / 60 seconds (Bitcoin)</p>
              <p>• Intelligent caching with 2-minute expiration</p>
              <p>• Block-based change detection</p>
              <p>• Network-specific polling intervals</p>
              <p>• Persistent cache storage</p>
              <p>• Automatic cleanup and memory management</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
