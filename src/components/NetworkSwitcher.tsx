import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  ChevronDown, 
  Wifi, 
  WifiOff, 
  Loader2,
  Check,
  Plus,
  RefreshCw,
  Shield,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { ALCHEMY_CONFIG } from '@/config/alchemy';
import { ethers } from 'ethers';
import { useBalanceController } from '@/hooks/useBalanceController';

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
  },
  // Bitcoin networks
  'bitcoin-mainnet': {
    name: 'Bitcoin Mainnet',
    symbol: 'BTC',
    color: 'bg-orange-500',
    rpcUrl: 'https://blockstream.info/api', // Bitcoin API endpoint
    chainId: 0 // Bitcoin doesn't use chainId
  },
  'bitcoin-testnet': {
    name: 'Bitcoin Testnet',
    symbol: 'tBTC',
    color: 'bg-orange-400',
    rpcUrl: 'https://blockstream.info/testnet/api', // Bitcoin testnet API endpoint
    chainId: 0 // Bitcoin doesn't use chainId
  }
};

interface NetworkSwitcherProps {
  currentNetwork: string;
  availableNetworks: string[];
  onNetworkChange: (networkId: string) => void;
  walletId: string;
  walletAddress: string;
  className?: string;
}

interface NetworkBalance {
  network_id: string;
  balance: string;
  balance_formatted: string;
  symbol: string;
  last_updated: string;
  is_active: boolean;
}

const NetworkSwitcher: React.FC<NetworkSwitcherProps> = ({
  currentNetwork,
  availableNetworks,
  onNetworkChange,
  walletId,
  walletAddress,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingNetwork, setIsAddingNetwork] = useState(false);
  const [networkBalances, setNetworkBalances] = useState<Record<string, NetworkBalance>>({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // ✅ NEW STATE FOR CASCADING SELECTION
  const [selectedNetworkType, setSelectedNetworkType] = useState<'mainnet' | 'testnet'>('mainnet');
  const [selectedSpecificNetwork, setSelectedSpecificNetwork] = useState<string>('');

  // ✅ HELPER FUNCTIONS FOR NETWORK CATEGORIZATION
  const isMainnetNetwork = (networkId: string): boolean => {
    const mainnetNetworks = ['ethereum', 'polygon', 'bsc', 'arbitrum', 'bitcoin-mainnet'];
    return mainnetNetworks.includes(networkId);
  };

  const isTestnetNetwork = (networkId: string): boolean => {
    const testnetNetworks = ['polygon-amoy', 'bsc-testnet', 'bitcoin-testnet'];
    return testnetNetworks.includes(networkId);
  };

  const getNetworksByType = (type: 'mainnet' | 'testnet'): string[] => {
    return availableNetworks.filter(networkId => {
      if (type === 'mainnet') return isMainnetNetwork(networkId);
      if (type === 'testnet') return isTestnetNetwork(networkId);
      return false;
    });
  };

  // ✅ INITIALIZE STATE BASED ON CURRENT NETWORK
  useEffect(() => {
    if (currentNetwork) {
      if (isMainnetNetwork(currentNetwork)) {
        setSelectedNetworkType('mainnet');
      } else if (isTestnetNetwork(currentNetwork)) {
        setSelectedNetworkType('testnet');
      }
      setSelectedSpecificNetwork(currentNetwork);
    }
  }, [currentNetwork]);

  // ✅ BALANCE CONTROLLER INTEGRATION
  const { 
    addWallet, 
    removeWallet, 
    refreshWalletBalance, 
    refreshNetworkBalances,
    refreshAllBalances: controllerRefreshAll,
    isConnected: controllerConnected 
  } = useBalanceController();

  // ✅ INITIALIZE BALANCE CONTROLLER
  useEffect(() => {
    fetchNetworkBalances();
    
    // Add wallet to balance controller for all available networks
    availableNetworks.forEach(networkId => {
      if (ALCHEMY_CONFIG.supportsWebSocket(networkId)) {
        addWallet(walletId, walletAddress, networkId);
      }
    });
  }, [walletId, walletAddress, availableNetworks.join(',')]);

  // ✅ CLEANUP ON UNMOUNT
  useEffect(() => {
    return () => {
      // Remove wallet from balance controller
      removeWallet(walletId);
    };
  }, [walletId]);

  // Fetch all network balances for the wallet
  const fetchNetworkBalances = async () => {
    try {
      const { data, error } = await (supabase as any)
        .from('wallet_network_balances')
        .select('*')
        .eq('wallet_id', walletId)
        .eq('is_active', true);

      if (error) {
        console.error('Error fetching network balances:', error);
        return;
      }

      // Convert array to object for easy lookup
      const balances: Record<string, NetworkBalance> = {};
      data?.forEach((balance: any) => {
        balances[balance.network_id] = balance;
      });

      setNetworkBalances(balances);
    } catch (error) {
      console.error('Error fetching network balances:', error);
    }
  };

  // Add new network to wallet
  const addNetworkToWallet = async (networkId: string) => {
    setIsAddingNetwork(true);
    try {
      const { data, error } = await (supabase as any).rpc('add_network_to_wallet', {
        wallet_id: walletId,
        network_id: networkId
      });

      if (error) {
        console.error('Error adding network:', error);
        toast.error('Failed to add network');
        return;
      }

      if ((data as any)?.success) {
        toast.success(`${NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG]?.name} network added successfully`);
        
        // Fetch balance for the new network
        await fetchBalanceForNetwork(networkId);
        
        // Refresh network balances
        await fetchNetworkBalances();
        
        // Update available networks
        onNetworkChange(networkId);
      }
    } catch (error) {
      console.error('Error adding network:', error);
      toast.error('Failed to add network');
    } finally {
      setIsAddingNetwork(false);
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
      const { error } = await (supabase as any).rpc('update_wallet_balance' as any, {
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

  // ✅ ENHANCED REFRESH WITH BALANCE CONTROLLER
  const refreshAllBalances = async () => {
    setIsRefreshing(true);
    try {
      if (controllerConnected) {
        // Use balance controller for real-time updates
        controllerRefreshAll();
        toast.success('Balances refreshed via WebSocket');
      } else {
        // Fallback to HTTP method
        const promises = availableNetworks.map(networkId => fetchBalanceForNetwork(networkId));
        await Promise.all(promises);
        
        // Refresh network balances display
        await fetchNetworkBalances();
        
        toast.success('Balances refreshed successfully');
      }
    } catch (error) {
      console.error('Error refreshing balances:', error);
      toast.error('Failed to refresh balances');
    } finally {
      setIsRefreshing(false);
    }
  };

  // ✅ ENHANCED NETWORK SWITCH WITH BALANCE CONTROLLER
  const handleNetworkSwitch = async (networkId: string) => {
    if (networkId === currentNetwork) return;

    setIsLoading(true);
    try {
      // ✅ IMMEDIATE UI UPDATE - Clear cached balance to prevent showing wrong balance
      onNetworkChange(networkId);
      
      // ✅ CLEAR THE BALANCE DISPLAY IMMEDIATELY
      setNetworkBalances(prev => ({
        ...prev,
        [networkId]: undefined // Clear the balance for the new network
      }));
      
      // Update preferred network in database
      const { error } = await (supabase as any)
        .from('wallet_network_preferences' as any)
        .upsert({
          wallet_id: walletId,
          preferred_network: networkId
        } as any);

      if (error) {
        console.error('Error updating network preference:', error);
        toast.error('Failed to switch network');
        return;
      }

      // ✅ TRIGGER BALANCE CONTROLLER REFRESH
      if (controllerConnected && ALCHEMY_CONFIG.supportsWebSocket(networkId)) {
        refreshNetworkBalances(networkId);
      } else {
        // Fallback to HTTP method
        await fetchBalanceForNetwork(networkId);
      }
      
      // ✅ REFRESH NETWORK BALANCES TO GET UPDATED DATA
      await fetchNetworkBalances();
      
      toast.success(`Switched to ${NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG]?.name}`);
    } catch (error) {
      console.error('Error switching network:', error);
      toast.error('Failed to switch network');
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ HANDLE NETWORK TYPE SELECTION (Mainnet/Testnet)
  const handleNetworkTypeChange = (type: 'mainnet' | 'testnet') => {
    setSelectedNetworkType(type);
    setSelectedSpecificNetwork(''); // Reset specific network selection
  };

  // ✅ HANDLE SPECIFIC NETWORK SELECTION
  const handleSpecificNetworkChange = async (networkId: string) => {
    setSelectedSpecificNetwork(networkId);
    await handleNetworkSwitch(networkId);
  };

  // Get available networks to add (filtered by selected type)
  const getAvailableNetworksToAdd = () => {
    return Object.keys(NETWORK_CONFIG).filter(networkId => {
      // Only show networks that are not already available
      if (availableNetworks.includes(networkId)) return false;
      
      // Filter by selected network type
      if (selectedNetworkType === 'mainnet') {
        return isMainnetNetwork(networkId);
      } else if (selectedNetworkType === 'testnet') {
        return isTestnetNetwork(networkId);
      }
      
      return false;
    });
  };

  const currentNetworkConfig = NETWORK_CONFIG[currentNetwork as keyof typeof NETWORK_CONFIG];
  const currentBalance = networkBalances[currentNetwork];

  return (
    <Card className={`vdex-card ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Wifi className="w-5 h-5 text-[#E66B2D]" />
            Network Switcher
            {/* ✅ BALANCE CONTROLLER STATUS */}
            <div className={`w-2 h-2 rounded-full ${
              controllerConnected ? 'bg-green-500' : 'bg-red-500'
            }`} title={`Balance Controller: ${controllerConnected ? 'Connected' : 'Disconnected'}`} />
          </CardTitle>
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
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Current Network Display */}
        <div className="flex items-center justify-between p-3 bg-[rgba(230,107,45,0.1)] rounded-lg border border-[rgba(230,107,45,0.2)]">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${currentNetworkConfig?.color || 'bg-gray-500'}`} />
            <div>
              <div className="font-medium text-white">
                {currentNetworkConfig?.name || currentNetwork}
              </div>
              <div className="text-sm text-[#B3B3B3]">
                {currentNetworkConfig?.symbol || 'ETH'}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-medium text-white">
              {isLoading ? (
                <div className="flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Loading...</span>
                </div>
              ) : (
                currentBalance?.balance_formatted || '0.0'
              )}
            </div>
            <div className="text-sm text-[#B3B3B3]">
              {currentBalance?.symbol || currentNetworkConfig?.symbol || 'ETH'}
            </div>
          </div>
        </div>

        {/* ✅ NEW CASCADING NETWORK SELECTION */}
        <div className="space-y-3">
          {/* Step 1: Choose Network Type (Mainnet/Testnet) */}
          <div className="space-y-2">
            <label className="text-sm text-[#B3B3B3]">Choose Network Type:</label>
            <div className="flex gap-2">
              <Button
                variant={selectedNetworkType === 'mainnet' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleNetworkTypeChange('mainnet')}
                className={`flex-1 ${
                  selectedNetworkType === 'mainnet' 
                    ? 'bg-[#E66B2D] text-white' 
                    : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'
                }`}
              >
                <Shield className="w-4 h-4 mr-2" />
                Mainnet
              </Button>
              <Button
                variant={selectedNetworkType === 'testnet' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleNetworkTypeChange('testnet')}
                className={`flex-1 ${
                  selectedNetworkType === 'testnet' 
                    ? 'bg-[#E66B2D] text-white' 
                    : 'border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white'
                }`}
              >
                <Zap className="w-4 h-4 mr-2" />
                Testnet
              </Button>
            </div>
          </div>

          {/* Step 2: Choose Specific Network */}
          <div className="space-y-2">
            <label className="text-sm text-[#B3B3B3]">Choose Specific Network:</label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="w-full justify-between border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                  disabled={isLoading}
                >
                  <span>
                    {selectedSpecificNetwork 
                      ? NETWORK_CONFIG[selectedSpecificNetwork as keyof typeof NETWORK_CONFIG]?.name || selectedSpecificNetwork
                      : `Select ${selectedNetworkType} network`
                    }
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full min-w-[200px] bg-[#1C1C1E] border-[rgba(230,107,45,0.2)]">
                {getNetworksByType(selectedNetworkType).map(networkId => {
                  const networkConfig = NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG];
                  const balance = networkBalances[networkId];
                  const isCurrentNetwork = networkId === currentNetwork;
                  
                  return (
                    <DropdownMenuItem
                      key={networkId}
                      onClick={() => handleSpecificNetworkChange(networkId)}
                      className="flex items-center justify-between p-3 hover:bg-[rgba(230,107,45,0.1)]"
                      disabled={isCurrentNetwork}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${networkConfig?.color || 'bg-gray-500'}`} />
                        <div>
                          <div className="font-medium text-white">
                            {networkConfig?.name || networkId}
                          </div>
                          <div className="text-sm text-[#B3B3B3]">
                            {balance?.balance_formatted || '0.0'} {networkConfig?.symbol || 'ETH'}
                          </div>
                        </div>
                      </div>
                      {isCurrentNetwork && <Check className="w-4 h-4 text-[#E66B2D]" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* ✅ FILTERED ADD NETWORK SECTION */}
        {getAvailableNetworksToAdd().length > 0 && (
          <div className="space-y-2">
            <div className="text-sm text-[#B3B3B3]">
              Add New {selectedNetworkType === 'mainnet' ? 'Mainnet' : 'Testnet'} Network:
            </div>
            <div className="flex flex-wrap gap-2">
              {getAvailableNetworksToAdd().map(networkId => {
                const networkConfig = NETWORK_CONFIG[networkId as keyof typeof NETWORK_CONFIG];
                
                return (
                  <Button
                    key={networkId}
                    variant="outline"
                    size="sm"
                    onClick={() => addNetworkToWallet(networkId)}
                    disabled={isAddingNetwork}
                    className="border-[rgba(230,107,45,0.2)] text-[#B3B3B3] hover:text-white"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    {networkConfig?.name || networkId}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {/* Network Status */}
        <div className="flex items-center gap-2 text-sm text-[#B3B3B3]">
          <Wifi className="w-4 h-4" />
          <span>Connected to {availableNetworks.length} network{availableNetworks.length !== 1 ? 's' : ''}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default NetworkSwitcher;
