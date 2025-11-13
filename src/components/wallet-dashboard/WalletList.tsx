import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Wallet, 
  Copy, 
  Settings, 
  Send, 
  Download 
} from 'lucide-react';
import { SUPPORTED_NETWORKS } from '@/wallet-generation';
import { BITCOIN_NETWORKS } from '@/services/bitcoin/BitcoinNetworks';

interface WalletListProps {
  wallets: any[];
  hideBalances: boolean;
  walletNetworks: Record<string, string>;
  networkBalances: any;
  onWalletAction: (action: string, wallet: any) => void;
  onCopyToClipboard: (text: string) => void;
  onShowNetworkSwitchModal: (wallet: any) => void;
}

const WalletList: React.FC<WalletListProps> = ({ 
  wallets, 
  hideBalances,
  walletNetworks,
  networkBalances,
  onWalletAction,
  onCopyToClipboard,
  onShowNetworkSwitchModal
}) => {
  // EXACT SAME FUNCTION AS ORIGINAL
  const getWalletNetwork = (walletId: string, defaultNetwork: string = 'ethereum') => {
    return walletNetworks[walletId] || defaultNetwork;
  };

  // EXACT SAME FUNCTION AS ORIGINAL
  const formatCrypto = (amount: number | string, symbol: string) => {
    if (hideBalances) return '••••••';
    
    // Convert to number and format properly
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    // Handle very small amounts and formatting
    if (numAmount === 0) return `0.0 ${symbol}`;
    if (numAmount < 0.0001) return `<0.0001 ${symbol}`;
    
    return `${numAmount.toLocaleString(undefined, { 
      maximumFractionDigits: 4,
      minimumFractionDigits: 0
    })} ${symbol}`;
  };

  // Updated function to include Bitcoin networks
  const getNetworkSymbol = (networkId: string) => {
    // Check Bitcoin networks first
    const bitcoinNetwork = BITCOIN_NETWORKS.find(n => n.id === networkId);
    if (bitcoinNetwork) return bitcoinNetwork.symbol;
    
    // Check EVM networks
    const evmNetwork = SUPPORTED_NETWORKS.find(n => n.id === networkId);
    return evmNetwork ? evmNetwork.symbol : 'ETH';
  };

  // EXACT SAME LOGIC AS ORIGINAL
  const portfolioData = {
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
    }))
  };

  return (
    // EXACT SAME JSX AS ORIGINAL (lines 1294-1485)
    <Card className="vdex-card">
      <CardHeader>
        <CardTitle className="text-white">My Wallets</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {portfolioData.wallets.map((wallet) => (
          <div key={wallet.id} className="p-4 bg-[rgba(25,25,25,0.3)] rounded-lg border border-[rgba(230,107,45,0.1)]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-[#E66B2D] to-[#FF7F3E] rounded-full flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">{wallet.name}</h4>
                  <p className="text-[#B3B3B3] text-sm">{wallet.type} Wallet</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-[#B3B3B3] hover:text-white"
                  onClick={() => onCopyToClipboard(wallet.address)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-[#B3B3B3] hover:text-white"
                  onClick={() => onWalletAction('details', wallet)}
                >
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[#B3B3B3] text-sm">Address:</span>
                <span className="text-white text-sm font-mono">
                  {wallet.address.slice(0, 8)}...{wallet.address.slice(-8)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#B3B3B3] text-sm">Balance:</span>
                <span className="text-white font-semibold">
                  {(() => {
                    // ✅ SHOW BALANCE FOR WALLET-SPECIFIC NETWORK
                    const walletNetwork = getWalletNetwork(wallet.id, wallet.network);
                    const cacheKey = `${wallet.id}-${walletNetwork}`;
                    const networkBalance = networkBalances[cacheKey];
                    
                    console.log('🔍 Balance display debug:', {
                      walletId: wallet.id,
                      walletNetwork: walletNetwork,
                      originalNetwork: wallet.network,
                      cacheKey,
                      networkBalance,
                      allNetworkBalances: Object.keys(networkBalances),
                      isLoading: networkBalance?.isLoading
                    });
                    
                    // If we have a cached balance for the wallet's network, show it
                    if (networkBalance && !networkBalance.isLoading) {
                      const formattedBalance = formatCrypto(networkBalance.balance || 0, getNetworkSymbol(walletNetwork));
                      console.log('✅ Displaying balance:', formattedBalance);
                      return formattedBalance;
                    }
                    
                    // If loading or no cached balance, show loading
                    console.log('🔄 Showing loading for:', cacheKey);
                    return `Loading... ${getNetworkSymbol(walletNetwork)}`;
                  })()}
                </span>
              </div>
              
              {/* Network Switcher */}
              <div className="flex items-center justify-between">
                <span className="text-[#B3B3B3] text-sm">Network:</span>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    (() => {
                      // ✅ SHOW WALLET-SPECIFIC NETWORK COLOR
                      const walletNetwork = getWalletNetwork(wallet.id, wallet.network);
                      switch (walletNetwork) {
                        case 'ethereum': return 'bg-blue-500';
                        case 'ethereum-sepolia': return 'bg-blue-400';
                        case 'ethereum-goerli': return 'bg-blue-300';
                        case 'polygon': return 'bg-purple-500';
                        case 'polygon-amoy': return 'bg-purple-400';
                        case 'bsc': return 'bg-yellow-500';
                        case 'bsc-testnet': return 'bg-yellow-400';
                        case 'arbitrum': return 'bg-cyan-500';
                        case 'arbitrum-sepolia': return 'bg-cyan-400';
                        case 'optimism': return 'bg-red-500';
                        case 'optimism-sepolia': return 'bg-red-400';
                        case 'base': return 'bg-blue-600';
                        case 'base-sepolia': return 'bg-blue-500';
                        case 'all': return 'bg-gray-600';
                        default: return 'bg-gray-500';
                      }
                    })()
                  }`} />
                  <span className="text-white text-sm font-medium">
                    {(() => {
                      // ✅ SHOW WALLET-SPECIFIC NETWORK NAME
                      const walletNetwork = getWalletNetwork(wallet.id, wallet.network);
                      switch (walletNetwork) {
                        case 'ethereum': return 'Ethereum';
                        case 'ethereum-sepolia': return 'Ethereum Sepolia';
                        case 'ethereum-goerli': return 'Ethereum Goerli';
                        case 'polygon': return 'Polygon';
                        case 'polygon-amoy': return 'Polygon Amoy';
                        case 'bsc': return 'BNB Smart Chain';
                        case 'bsc-testnet': return 'BSC Testnet';
                        case 'arbitrum': return 'Arbitrum One';
                        case 'arbitrum-sepolia': return 'Arbitrum Sepolia';
                        case 'optimism': return 'Optimism';
                        case 'optimism-sepolia': return 'Optimism Sepolia';
                        case 'base': return 'Base';
                        case 'base-sepolia': return 'Base Sepolia';
                        case 'all': return 'All Networks';
                        default: return walletNetwork;
                      }
                    })()}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 px-2 text-xs border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                    onClick={() => onShowNetworkSwitchModal(wallet)}
                  >
                    Switch
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#B3B3B3] text-sm">24h Change:</span>
                <span className={`text-sm font-semibold ${wallet.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {wallet.change >= 0 ? '+' : ''}{wallet.change}%
                </span>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                <Badge variant="secondary" className="bg-[rgba(230,107,45,0.1)] text-[#E66B2D] text-xs">
                  {(() => {
                    // ✅ SHOW WALLET-SPECIFIC NETWORK IN BADGE
                    const walletNetwork = getWalletNetwork(wallet.id, wallet.network);
                    switch (walletNetwork) {
                      case 'ethereum': return 'Ethereum';
                      case 'ethereum-sepolia': return 'Ethereum Sepolia';
                      case 'ethereum-goerli': return 'Ethereum Goerli';
                      case 'polygon': return 'Polygon';
                      case 'polygon-amoy': return 'Polygon Amoy';
                      case 'bsc': return 'BNB Smart Chain';
                      case 'bsc-testnet': return 'BSC Testnet';
                      case 'arbitrum': return 'Arbitrum One';
                      case 'arbitrum-sepolia': return 'Arbitrum Sepolia';
                      case 'optimism': return 'Optimism';
                      case 'optimism-sepolia': return 'Optimism Sepolia';
                      case 'base': return 'Base';
                      case 'base-sepolia': return 'Base Sepolia';
                      default: return walletNetwork;
                    }
                  })()}
                </Badge>
              </div>

              {/* MetaMask-like Action Buttons */}
              <div className="flex gap-2 mt-4 pt-3 border-t border-[rgba(230,107,45,0.1)]">
                <Button 
                  size="sm" 
                  className="flex-1 bg-[#E66B2D] hover:bg-[#FF7F3E] text-white"
                  onClick={() => onWalletAction('send', wallet)}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="flex-1 border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                  onClick={() => onWalletAction('receive', wallet)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Receive
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default WalletList;







