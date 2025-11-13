import { useState, useCallback } from 'react';
import { WalletService } from '@/wallet-generation';
import { ALCHEMY_CONFIG } from '@/config/alchemy';
import { ethers } from 'ethers';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { BitcoinWalletService } from '@/services/bitcoin/BitcoinWalletService';
import { BITCOIN_NETWORKS, isBitcoinNetwork } from '@/services/bitcoin/BitcoinNetworks';

interface UseNetworkManagementReturn {
  walletNetworks: Record<string, string>;
  setWalletNetworks: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  availableNetworks: string[];
  setAvailableNetworks: React.Dispatch<React.SetStateAction<string[]>>;
  networkBalances: any;
  setNetworkBalances: React.Dispatch<React.SetStateAction<any>>;
  selectedNetwork: string;
  setSelectedNetwork: React.Dispatch<React.SetStateAction<string>>;
  getWalletNetwork: (walletId: string, defaultNetwork?: string) => string;
  handleNetworkSwitch: (walletId: string, networkId: string) => Promise<void>;
  refreshBalanceForNetwork: (walletId: string, networkId: string, walletsArray?: any[]) => Promise<any>;
}

export const useNetworkManagement = (wallets: any[] = []): UseNetworkManagementReturn => {
  // EXACT SAME STATE AS ORIGINAL (lines 74-77) + Bitcoin networks
  const [walletNetworks, setWalletNetworks] = useState<Record<string, string>>({});
  const [availableNetworks, setAvailableNetworks] = useState([
    'ethereum', 
    'polygon', 
    'bsc', 
    'arbitrum', 
    'optimism', 
    'base',
    ...BITCOIN_NETWORKS.map(n => n.id)
  ]);
  const [networkBalances, setNetworkBalances] = useState({});
  const [selectedNetwork, setSelectedNetwork] = useState('ethereum');

  const { toast: showToast } = useToast();

  // EXACT SAME FUNCTION AS ORIGINAL (lines 80-82)
  const getWalletNetwork = useCallback((walletId: string, defaultNetwork: string = 'ethereum') => {
    return walletNetworks[walletId] || defaultNetwork;
  }, [walletNetworks]);

  // EXACT SAME FUNCTION AS ORIGINAL (lines 532-613)
  const refreshBalanceForNetwork = useCallback(async (walletId: string, networkId: string, walletsArray?: any[]) => {
    try {
      console.log('🔄 refreshBalanceForNetwork called with:', { walletId, networkId });
      
      // Use provided wallets array or fall back to state
      const walletsToSearch = walletsArray || [];
      console.log('🔍 Available wallets:', walletsToSearch.map(w => ({ id: w.id, address: w.wallet_address })));
      
      const wallet = walletsToSearch.find(w => w.id === walletId);
      if (!wallet) {
        console.error('❌ Wallet not found:', { walletId, availableIds: walletsToSearch.map(w => w.id) });
        return null;
      }
      
      console.log('✅ Wallet found:', { id: wallet.id, address: wallet.wallet_address, network: wallet.network });

      let formattedBalance: string;
      let symbol: string;

      // Check if this is a Bitcoin network
      if (isBitcoinNetwork(networkId)) {
        // Allow any wallet to fetch Bitcoin balance
        console.log('₿ Fetching Bitcoin balance for wallet:', {
          walletId,
          networkId,
          walletAddress: wallet.wallet_address
        });
        
        console.log('₿ Fetching Bitcoin balance for:', {
          walletId,
          networkId,
          walletAddress: wallet.wallet_address
        });
        
        const bitcoinService = BitcoinWalletService.getInstance();
        const bitcoinBalance = await bitcoinService.fetchBitcoinBalance(wallet.wallet_address, networkId);
        formattedBalance = bitcoinBalance.balance.toString();
        symbol = BITCOIN_NETWORKS.find(n => n.id === networkId)?.symbol || 'BTC';
        
        console.log('₿ Bitcoin balance fetched:', {
          networkId,
          balance: formattedBalance,
          symbol
        });
      } else {
        // Handle EVM networks (existing logic)
        // Allow any wallet to fetch EVM balance
        console.log('🔗 Fetching EVM balance for wallet:', {
          walletId,
          networkId,
          walletAddress: wallet.wallet_address
        });
        
        const networkConfig = ALCHEMY_CONFIG.getRpcUrl(networkId);
        
        console.log('🔍 Fetching EVM balance for:', {
          walletId,
          networkId,
          walletAddress: wallet.wallet_address,
          rpcUrl: networkConfig
        });
        
        // Create provider with retry configuration
        const provider = new ethers.JsonRpcProvider(networkConfig, undefined, {
          staticNetwork: true,
          polling: false
        });
        
        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
        console.log('🔄 About to call provider.getBalance for:', wallet.wallet_address);
        console.log('🔄 Provider config:', { networkConfig, networkId });
        
        // Test provider connection
        try {
          const network = await provider.getNetwork();
          console.log('✅ Provider network detected:', network);
        } catch (networkError) {
          console.error('❌ Provider network detection failed:', networkError);
        }
        
        // Validate address format for EVM networks
        if (!wallet.wallet_address.match(/^0x[a-fA-F0-9]{40}$/)) {
          console.log(`⚠️ Invalid EVM address format for ${networkId}: ${wallet.wallet_address}`);
          formattedBalance = '0.0';
          symbol = getNetworkSymbol(networkId);
        } else {
          const balance = await provider.getBalance(wallet.wallet_address);
          formattedBalance = ethers.formatEther(balance);
          symbol = getNetworkSymbol(networkId);
        }
      }

      console.log('💰 Balance fetched:', {
        networkId,
        formattedBalance,
        symbol
      });

      // Update balance in database
      const { error } = await (supabase as any).rpc('update_wallet_balance', {
        wallet_id: walletId,
        network_id: networkId,
        balance: formattedBalance
      });

      if (error) {
        console.error('Error updating balance:', error);
      }

      return {
        balance: formattedBalance,
        symbol
      };
    } catch (error) {
      console.error('❌ Error refreshing balance for network:', error);
      console.error('❌ Error details:', {
        message: error.message,
        code: error.code,
        stack: error.stack,
        walletId,
        networkId
      });
      return null;
    }
  }, []);

  // EXACT SAME FUNCTION AS ORIGINAL (lines 373-505)
  const handleNetworkSwitch = useCallback(async (walletId: string, networkId: string) => {
    try {
      // Find the wallet to validate network compatibility
      const wallet = wallets.find(w => w.id === walletId);
      if (!wallet) {
        console.error('❌ Wallet not found for network switch:', walletId);
        return;
      }

      // Allow seamless switching between any networks
      console.log('🔄 Switching wallet to network:', {
        walletId,
        networkId,
        walletAddress: wallet.wallet_address,
        currentNetwork: wallet.network
      });

      // ✅ UPDATE WALLET-SPECIFIC NETWORK
      setWalletNetworks(prev => ({
        ...prev,
        [walletId]: networkId
      }));
      
      // Update selected network if this is the currently selected wallet
      setSelectedNetwork(networkId);
      
      // Update available networks if needed
      setAvailableNetworks(prev => {
        if (!prev.includes(networkId)) {
          return [...prev, networkId];
        }
        return prev;
      });
      
      // ✅ CLEAR BALANCE CACHE TO PREVENT SHOWING WRONG BALANCE
      const cacheKey = `${walletId}-${networkId}`;
        
      // ✅ IMMEDIATELY CLEAR ANY EXISTING CACHE FOR THIS NETWORK
      setNetworkBalances(prev => ({
        ...prev,
        [cacheKey]: {
          balance: undefined,
          symbol: getNetworkSymbol(networkId),
          isLoading: true
        }
      }));
      
      console.log('🔄 Cleared balance cache for wallet', walletId, 'network switch to:', networkId);
      
      // ✅ ALWAYS FETCH FROM BLOCKCHAIN - NO CACHED BALANCE
      console.log('🔄 Fetching balance from blockchain for wallet', walletId, 'network:', networkId);
      
      // ✅ FETCH BALANCE FROM BLOCKCHAIN
      try {
        const blockchainBalance = await refreshBalanceForNetwork(walletId, networkId, []);
          
        if (blockchainBalance) {
          console.log('✅ Blockchain balance fetched:', blockchainBalance);
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: { ...blockchainBalance, isLoading: false }
          }));
        } else {
          // Show 0 balance if fetch failed
          setNetworkBalances(prev => ({
            ...prev,
            [cacheKey]: { 
              balance: '0.0', 
              symbol: getNetworkSymbol(networkId), 
              isLoading: false 
            }
          }));
        }
      } catch (error) {
        console.error('❌ Failed to fetch balance from blockchain:', error);
        // Show 0 balance on error
        setNetworkBalances(prev => ({
          ...prev,
          [cacheKey]: { 
            balance: '0.0', 
            symbol: getNetworkSymbol(networkId), 
            isLoading: false 
          }
        }));
      }
      
      showToast({
        title: "Network Switched! 🌐",
        description: `Switched wallet to ${networkId} network`,
      });
    } catch (error) {
      console.error('Network switch failed:', error);
      showToast({
        title: "Switch Failed",
        description: "Failed to switch network. Please try again.",
        variant: "destructive"
      });
    }
  }, [refreshBalanceForNetwork, showToast]);

  // Helper function for network symbol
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

  return {
    walletNetworks,
    setWalletNetworks,
    availableNetworks,
    setAvailableNetworks,
    networkBalances,
    setNetworkBalances,
    selectedNetwork,
    setSelectedNetwork,
    getWalletNetwork,
    handleNetworkSwitch,
    refreshBalanceForNetwork
  };
};
