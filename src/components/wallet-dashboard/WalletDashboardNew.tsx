import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, EyeOff, Plus } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

// Import our extracted components
import PortfolioOverview from './PortfolioOverview';
import WalletList from './WalletList';
import SendTransactionModal from './modals/SendTransactionModal';

// Import our custom hooks
import { useWalletData } from '@/hooks/wallet-dashboard/useWalletData';
import { useWalletModals } from '@/hooks/wallet-dashboard/useWalletModals';
import { useNetworkManagement } from '@/hooks/wallet-dashboard/useNetworkManagement';

const WalletDashboardNew = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hideBalances, setHideBalances] = useState(false);
  const { toast: showToast } = useToast();

  // Use our custom hooks
  const { wallets, loading, refreshBalances } = useWalletData(user?.id);
  const { modals, openModal, closeModal } = useWalletModals();
  const {
    walletNetworks,
    setWalletNetworks,
    networkBalances,
    setNetworkBalances,
    selectedNetwork,
    setSelectedNetwork,
    getWalletNetwork,
    handleNetworkSwitch,
    refreshBalanceForNetwork
  } = useNetworkManagement();

  // Initialize wallet networks when wallets are loaded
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
  }, [wallets, walletNetworks, setWalletNetworks, setSelectedNetwork]);

  // Initialize network balances for each wallet
  useEffect(() => {
    if (wallets.length > 0 && selectedNetwork) {
      wallets.forEach(wallet => {
        const cacheKey = `${wallet.id}-${selectedNetwork}`;
        
        console.log('🔍 Initializing balance for wallet:', {
          walletId: wallet.id,
          network: selectedNetwork,
          cacheKey,
          address: wallet.wallet_address
        });
        
        // Only set loading state if we don't already have a cached balance
        setNetworkBalances(prev => {
          const existingBalance = prev[cacheKey];
          console.log('🔍 Existing balance check:', {
            cacheKey,
            existingBalance,
            hasBalance: !!existingBalance?.balance,
            isLoading: existingBalance?.isLoading
          });
          
          if (existingBalance && !existingBalance.isLoading) {
            // Keep existing balance, don't reset to loading
            console.log('✅ Keeping existing balance for:', cacheKey);
            return prev;
          }
          
          // Only set loading for new wallets or if no cached balance exists
          console.log('🔄 Setting loading state for:', cacheKey);
          return {
            ...prev,
            [cacheKey]: { 
              balance: existingBalance?.balance || undefined, 
              symbol: getNetworkSymbol(selectedNetwork), 
              isLoading: true 
            }
          };
        });

        // Fetch initial balance from blockchain
        refreshBalanceForNetwork(wallet.id, selectedNetwork, wallets).then(blockchainBalance => {
          if (blockchainBalance) {
            console.log('✅ Initial balance fetched:', blockchainBalance);
            setNetworkBalances(prev => ({
              ...prev,
              [cacheKey]: { ...blockchainBalance, isLoading: false }
            }));
          } else {
            console.log('❌ No balance returned, showing 0.0');
            setNetworkBalances(prev => ({
              ...prev,
              [cacheKey]: { 
                balance: '0.0', 
                symbol: getNetworkSymbol(selectedNetwork), 
                isLoading: false 
              }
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
  }, [wallets, selectedNetwork, setNetworkBalances, refreshBalanceForNetwork]);

  // Helper function to get network symbol
  const getNetworkSymbol = (networkId: string) => {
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
      'base-sepolia': 'ETH'
    };
    return networkMap[networkId] || 'ETH';
  };

  // Utility function to copy to clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast({
        title: "Copied!",
        description: "Address copied to clipboard",
      });
    } catch (err) {
      showToast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard",
        variant: "destructive"
      });
    }
  };

  // Handle wallet actions
  const handleWalletAction = (action: string, wallet: any) => {
    switch (action) {
      case 'send':
        openModal('send', wallet);
        break;
      case 'receive':
        openModal('receive', wallet);
        break;
      case 'details':
        openModal('details', wallet);
        break;
      case 'generate':
        navigate('/wallet-generation');
        break;
      default:
        break;
    }
  };

  // Handle network switch modal
  const handleShowNetworkSwitchModal = (wallet: any) => {
    openModal('networkSwitch', wallet);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Please log in</h2>
          <p className="text-[#B3B3B3]">You need to be logged in to access your wallet dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Wallet Dashboard</h1>
            <p className="text-[#B3B3B3]">Multi-wallet portfolio with real-time analytics</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setHideBalances(!hideBalances)}
              className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white hover:bg-[rgba(230,107,45,0.1)]"
            >
              {hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            <Button 
              className="vdex-gradient-button text-white"
              onClick={() => handleWalletAction('generate', null)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Generate Wallet
            </Button>
          </div>
        </div>

        {/* Portfolio Overview */}
        <PortfolioOverview 
          wallets={wallets}
          loading={loading}
          hideBalances={hideBalances}
          onRefresh={refreshBalances}
        />

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-[rgba(25,25,25,0.5)] border border-[rgba(230,107,45,0.2)]">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#E66B2D]">Overview</TabsTrigger>
            <TabsTrigger value="transactions" className="data-[state=active]:bg-[#E66B2D]">Transactions</TabsTrigger>
            <TabsTrigger value="defi" className="data-[state=active]:bg-[#E66B2D]">DeFi</TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-[#E66B2D]">AI Analytics</TabsTrigger>
            <TabsTrigger value="social" className="data-[state=active]:bg-[#E66B2D]">Social Trading</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Wallets */}
              <WalletList 
                wallets={wallets}
                hideBalances={hideBalances}
                walletNetworks={walletNetworks}
                networkBalances={networkBalances}
                onWalletAction={handleWalletAction}
                onCopyToClipboard={copyToClipboard}
                onShowNetworkSwitchModal={handleShowNetworkSwitchModal}
              />

              {/* Assets - Placeholder for now */}
              <div className="vdex-card">
                <div className="p-6 text-center">
                  <h3 className="text-white font-semibold mb-2">Asset Allocation</h3>
                  <p className="text-[#B3B3B3]">Asset breakdown will be implemented here</p>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <div className="text-center py-12">
              <h3 className="text-white font-semibold mb-2">Transaction History</h3>
              <p className="text-[#B3B3B3]">Transaction history component will be implemented here</p>
            </div>
          </TabsContent>

          <TabsContent value="defi" className="space-y-6">
            <div className="text-center py-12">
              <h3 className="text-white font-semibold mb-2">DeFi Section</h3>
              <p className="text-[#B3B3B3]">DeFi section will be implemented here</p>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="text-center py-12">
              <h3 className="text-white font-semibold mb-2">AI Analytics</h3>
              <p className="text-[#B3B3B3]">AI Analytics section will be implemented here</p>
            </div>
          </TabsContent>

          <TabsContent value="social" className="space-y-6">
            <div className="text-center py-12">
              <h3 className="text-white font-semibold mb-2">Social Trading</h3>
              <p className="text-[#B3B3B3]">Social Trading section will be implemented here</p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Modals */}
        <SendTransactionModal 
          isOpen={modals.send}
          onClose={() => closeModal('send')}
          wallet={modals.selectedWallet}
          selectedNetwork={selectedNetwork}
          networkBalances={networkBalances}
          onCopyToClipboard={copyToClipboard}
          onRefreshBalances={refreshBalances}
        />

        {/* Placeholder for other modals */}
        {modals.receive && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#0D0D0D] border border-[rgba(230,107,45,0.2)] text-white p-6 rounded-lg">
              <h3 className="text-white font-semibold mb-2">Receive Modal</h3>
              <p className="text-[#B3B3B3] mb-4">Receive modal will be implemented here</p>
              <Button onClick={() => closeModal('receive')} className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white">
                Close
              </Button>
            </div>
          </div>
        )}

        {modals.details && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#0D0D0D] border border-[rgba(230,107,45,0.2)] text-white p-6 rounded-lg">
              <h3 className="text-white font-semibold mb-2">Wallet Details Modal</h3>
              <p className="text-[#B3B3B3] mb-4">Wallet details modal will be implemented here</p>
              <Button onClick={() => closeModal('details')} className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white">
                Close
              </Button>
            </div>
          </div>
        )}

        {modals.networkSwitch && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-[#0D0D0D] border border-[rgba(230,107,45,0.2)] text-white p-6 rounded-lg">
              <h3 className="text-white font-semibold mb-2">Network Switch Modal</h3>
              <p className="text-[#B3B3B3] mb-4">Network switch modal will be implemented here</p>
              <Button onClick={() => closeModal('networkSwitch')} className="bg-[#E66B2D] hover:bg-[#FF7F3E] text-white">
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletDashboardNew;







