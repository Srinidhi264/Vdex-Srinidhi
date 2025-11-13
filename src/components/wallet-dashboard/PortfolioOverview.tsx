import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  Wallet, 
  Globe, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw 
} from 'lucide-react';

interface PortfolioOverviewProps {
  wallets: any[];
  loading: boolean;
  hideBalances: boolean;
  onRefresh: () => Promise<void>;
}

const PortfolioOverview: React.FC<PortfolioOverviewProps> = ({ 
  wallets, 
  loading, 
  hideBalances,
  onRefresh 
}) => {
  // EXACT SAME LOGIC AS ORIGINAL
  const portfolioData = {
    totalValue: wallets.reduce((sum, wallet) => sum + (wallet.balance_cache?.main || 0), 0),
    change24h: 0, // TODO: Implement real-time price tracking
    wallets: wallets.map(wallet => ({
      ...wallet, // Keep all original properties
      id: wallet.id,
      name: wallet.name,
      type: 'Generated',
      address: wallet.wallet_address,
      balance: wallet.balance_cache?.main || 0,
      change: 0, // TODO: Implement real-time tracking
      networks: [wallet.network],
      metadata: wallet.metadata,
      privateKey: (wallet as any)?.privateKey
    })),
    assets: [], // TODO: Implement asset breakdown
    defiPositions: [] // TODO: Implement DeFi positions
  };

  // EXACT SAME FUNCTION AS ORIGINAL
  const formatCurrency = (amount: number) => {
    return hideBalances ? '••••••' : `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
  };

  // EXACT SAME FUNCTION AS ORIGINAL
  const getBalanceStatusColor = () => {
    if (wallets.length === 0) return 'bg-gray-500';
    
    const mostRecentUpdate = Math.max(
      ...wallets.map(w => w.last_balance_update ? new Date(w.last_balance_update).getTime() : 0)
    );
    
    if (mostRecentUpdate === 0) return 'bg-red-500';
    
    const age = Date.now() - mostRecentUpdate;
    if (age < 60000) return 'bg-green-500'; // Less than 1 minute
    if (age < 300000) return 'bg-yellow-500'; // Less than 5 minutes
    return 'bg-red-500'; // More than 5 minutes
  };

  // EXACT SAME FUNCTION AS ORIGINAL
  const getBalanceStatusText = () => {
    if (wallets.length === 0) return 'No wallets';
    
    const mostRecentUpdate = Math.max(
      ...wallets.map(w => w.last_balance_update ? new Date(w.last_balance_update).getTime() : 0)
    );
    
    if (mostRecentUpdate === 0) return 'Never updated';
    
    const age = Date.now() - mostRecentUpdate;
    if (age < 60000) return 'Updated just now';
    if (age < 300000) return `Updated ${Math.floor(age / 60000)}m ago`;
    return `Updated ${Math.floor(age / 60000)}m ago`;
  };

  return (
    // EXACT SAME JSX AS ORIGINAL (lines 1205-1278)
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <Card className="vdex-card md:col-span-2">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[#E66B2D]" />
              Total Portfolio Value
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onRefresh}
              disabled={loading}
              className="text-[#B3B3B3] hover:text-[#E66B2D] hover:bg-[rgba(230,107,45,0.1)]"
              title="Refresh balances from blockchain"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-white">
              {formatCurrency(portfolioData.totalValue)}
            </div>
            <div className="text-sm text-[#B3B3B3]">
              Total across all networks
            </div>
            <div className="text-xs text-[#8E8E93] flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${getBalanceStatusColor()}`}></div>
              {getBalanceStatusText()}
            </div>
            <div className="flex items-center gap-2">
              {portfolioData.change24h >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
              <span className={`text-sm ${portfolioData.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {portfolioData.change24h >= 0 ? '+' : ''}{portfolioData.change24h}% (24h)
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-[#E66B2D]" />
            Active Wallets
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{portfolioData.wallets.length}</div>
          <p className="text-[#B3B3B3] text-sm">Connected wallets</p>
        </CardContent>
      </Card>

      <Card className="vdex-card">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#E66B2D]" />
            Networks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">
            {new Set(wallets.map(w => w.network)).size}
          </div>
          <p className="text-[#B3B3B3] text-sm">Active networks</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PortfolioOverview;







