import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw,
  Eye,
  EyeOff,
  DollarSign,
  Coins
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { ALCHEMY_CONFIG } from '@/config/alchemy';
import { ethers } from 'ethers';

// Network configuration
const NETWORK_CONFIG = {
  'ethereum': {
    name: 'Ethereum',
    symbol: 'ETH',
    color: 'bg-blue-500',
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('ethereum'),
    chainId: 1
  },
  'polygon': {
    name: 'Polygon',
    symbol: 'MATIC',
    color: 'bg-purple-500',
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('polygon'),
    chainId: 137
  },
  'bsc': {
    name: 'BSC',
    symbol: 'BNB',
    color: 'bg-yellow-500',
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('bsc'),
    chainId: 56
  },
  'arbitrum': {
    name: 'Arbitrum',
    symbol: 'ETH',
    color: 'bg-cyan-500',
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('arbitrum'),
    chainId: 42161
  },
  'polygon-amoy': {
    name: 'Polygon Amoy',
    symbol: 'MATIC',
    color: 'bg-purple-400',
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('polygon-amoy'),
    chainId: 80002
  },
  'bsc-testnet': {
    name: 'BSC Testnet',
    symbol: 'BNB',
    color: 'bg-yellow-400',
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('bsc-testnet'),
    chainId: 97
  }
};

interface MultiNetworkBalanceProps {
  walletId: string;
  currentNetwork: string;
  walletAddress: string;
  className?: string;
}

interface NetworkBalance {
  network_id: string;
  balance: string;
  balance_formatted: string;
  symbol: string;
  usd_value: number | null;
  last_updated: string;
  is_active: boolean;
}

interface TotalPortfolio {
  totalValue: number;
  totalValueUSD: number;
  networkCount: number;
  lastUpdated: string;
}

const MultiNetworkBalance: React.FC<MultiNetworkBalanceProps> = ({
  walletId,
  currentNetwork,
  walletAddress,
  className = ''
}) => {
  const [networkBalances, setNetworkBalances] = useState<Record<string, NetworkBalance>>({});
  const [totalPortfolio, setTotalPortfolio] = useState<TotalPortfolio>({
    totalValue: 0,
    totalValueUSD: 0,
    networkCount: 0,
    lastUpdated: new Date().toISOString()
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showBalances, setShowBalances] = useState(true);

  // Fetch network balances on component mount
  useEffect(() => {
    fetchNetworkBalances();
  }, [walletId]);

  // Fetch all network balances for the wallet
  const fetchNetworkBalances = async () => {
    try {
      const { data, error } = await supabase
        .from('wallet_network_balances')
        .select('*')
        .eq('wallet_id', walletId)
        .eq('is_active', true)
        .order('last_updated', { ascending: false });

      if (error) {
        console.error('Error fetching network balances:', error);
        toast.error('Failed to fetch balances');
        return;
      }

      // Convert array to object for easy lookup
      const balances: Record<string, NetworkBalance> = {};
      let totalValueUSD = 0;
      let networkCount = 0;

      data?.forEach(balance => {
        balances[balance.network_id] = balance;
        if (balance.usd_value) {
          totalValueUSD += balance.usd_value;
        }
        networkCount++;
      });

      setNetworkBalances(balances);
      setTotalPortfolio({
        totalValue: totalValueUSD,
        totalValueUSD,
        networkCount,
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching network balances:', error);
      toast.error('Failed to fetch balances');
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh all network balances
  const refreshAllBalances = async () => {
    setIsRefreshing(true);
    try {
      const promises = Object.keys(networkBalances).map(networkId => 
        fetchBalanceForNetwork(networkId)
      );
      await Promise.all(promises);
      
      // Refresh network balances display
      await fetchNetworkBalances();
      
      toast.success('Balances refreshed successfully');
    } catch (error) {
      console.error('Error refreshing balances:', error);
      toast.error('Failed to refresh balances');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Fetch balance for specific network
  const fetchBalanceForNetwork = async (networkId: string) => {
    try {
      const networkConfig = NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG];
      if (!networkConfig) return;

      const provider = new ethers.JsonRpcProvider(networkConfig.rpcUrl);
      const balance = await provider.getBalance(walletAddress);
      const formattedBalance = ethers.formatEther(balance);

      // Update balance in database
      const { error } = await supabase.rpc('update_wallet_balance', {
        wallet_id: walletId,
        network_id: networkId,
        balance: formattedBalance,
        symbol: networkConfig.symbol
      });

      if (error) {
        console.error('Error updating balance:', error);
      }
    } catch (error) {
      console.error('Error fetching balance for network:', error);
    }
  };

  // Format balance display
  const formatBalance = (balance: string, symbol: string) => {
    const num = parseFloat(balance);
    if (num === 0) return '0.0';
    if (num < 0.001) return '< 0.001';
    if (num < 1) return num.toFixed(4);
    if (num < 1000) return num.toFixed(2);
    return num.toFixed(0);
  };

  // Get current network balance
  const getCurrentNetworkBalance = () => {
    const balance = networkBalances[currentNetwork];
    if (!balance) return { balance: '0.0', symbol: 'ETH' };
    return {
      balance: formatBalance(balance.balance_formatted, balance.symbol),
      symbol: balance.symbol
    };
  };

  // Get network name
  const getNetworkName = (networkId: string) => {
    return NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG]?.name || networkId;
  };

  // Get network color
  const getNetworkColor = (networkId: string) => {
    return NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG]?.color || 'bg-gray-500';
  };

  if (isLoading) {
    return (
      <Card className={`vdex-card ${className}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="w-6 h-6 animate-spin text-[#E66B2D]" />
            <span className="ml-2 text-[#B3B3B3]">Loading balances...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentBalance = getCurrentNetworkBalance();

  return (
    <Card className={`vdex-card ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Wallet className="w-5 h-5 text-[#E66B2D]" />
            Portfolio Overview
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBalances(!showBalances)}
              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
            >
              {showBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshAllBalances}
              disabled={isRefreshing}
              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Current Network Balance */}
        <div className="p-4 bg-[rgba(230,107,45,0.1)] rounded-lg border border-[rgba(230,107,45,0.2)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-4 h-4 rounded-full ${getNetworkColor(currentNetwork)}`} />
              <div>
                <div className="font-medium text-white">
                  {getNetworkName(currentNetwork)}
                </div>
                <div className="text-sm text-[#B3B3B3]">
                  Current Network
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {showBalances ? currentBalance.balance : '••••'}
              </div>
              <div className="text-sm text-[#B3B3B3]">
                {currentBalance.symbol}
              </div>
            </div>
          </div>
        </div>

        {/* Total Portfolio Value */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-[rgba(255,255,255,0.05)] rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-[#E66B2D]" />
              <span className="text-sm text-[#B3B3B3]">Total Value</span>
            </div>
            <div className="text-lg font-semibold text-white">
              {showBalances ? `$${totalPortfolio.totalValueUSD.toFixed(2)}` : '••••'}
            </div>
          </div>
          <div className="p-3 bg-[rgba(255,255,255,0.05)] rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Coins className="w-4 h-4 text-[#E66B2D]" />
              <span className="text-sm text-[#B3B3B3]">Networks</span>
            </div>
            <div className="text-lg font-semibold text-white">
              {totalPortfolio.networkCount}
            </div>
          </div>
        </div>

        {/* All Network Balances */}
        <div className="space-y-2">
          <div className="text-sm font-medium text-[#B3B3B3]">All Networks</div>
          <div className="space-y-2">
            {Object.entries(networkBalances).map(([networkId, balance]) => {
              const networkConfig = NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG];
              const isCurrentNetwork = networkId === currentNetwork;
              
              return (
                <div
                  key={networkId}
                  className={`p-3 rounded-lg border ${
                    isCurrentNetwork 
                      ? 'bg-[rgba(230,107,45,0.1)] border-[rgba(230,107,45,0.3)]' 
                      : 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${getNetworkColor(networkId)}`} />
                      <div>
                        <div className="font-medium text-white">
                          {networkConfig?.name || networkId}
                        </div>
                        <div className="text-sm text-[#B3B3B3]">
                          {balance.symbol}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-white">
                        {showBalances ? formatBalance(balance.balance_formatted, balance.symbol) : '••••'}
                      </div>
                      <div className="text-sm text-[#B3B3B3]">
                        {balance.usd_value ? `$${balance.usd_value.toFixed(2)}` : 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Last Updated */}
        <div className="text-xs text-[#B3B3B3] text-center">
          Last updated: {new Date(totalPortfolio.lastUpdated).toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default MultiNetworkBalance;
