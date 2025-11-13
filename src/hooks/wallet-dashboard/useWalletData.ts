import { useState, useEffect, useCallback } from 'react';
import { WalletService } from '@/wallet-generation';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface UseWalletDataReturn {
  wallets: any[];
  loading: boolean;
  refreshBalances: () => Promise<void>;
  fetchWallets: (isInitialLoad?: boolean) => Promise<void>;
}

export const useWalletData = (userId?: string): UseWalletDataReturn => {
  const [wallets, setWallets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast: showToast } = useToast();

  // Fetch wallets function
  const fetchWallets = useCallback(async (isInitialLoad: boolean = false) => {
    if (userId) {
      try {
        const userWallets = await WalletService.getUserWallets(userId);
        console.log('🔍 Fetched wallets:', userWallets);
        console.log('🔍 Full wallet objects:', userWallets.map(w => ({
          id: w.id,
          name: w.name,
          address: w.wallet_address,
          network: w.network,
          balance_cache: w.balance_cache,
          balance: w.balance,
          balance_cache_main: w.balance_cache?.main,
          all_keys: Object.keys(w)
        })));
        
        // Check for Bitcoin wallets specifically
        const bitcoinWallets = userWallets.filter(w => w.network?.includes('bitcoin'));
        console.log('₿ Bitcoin wallets found:', bitcoinWallets.length);
        bitcoinWallets.forEach(w => {
          console.log('₿ Bitcoin wallet details:', {
            id: w.id,
            name: w.name,
            address: w.wallet_address,
            network: w.network
          });
        });
        setWallets(userWallets);

        // Initialize multi-network support for each wallet (skip for now due to missing DB functions)
        if (isInitialLoad && userWallets.length > 0) {
          console.log('🔍 Skipping multi-network initialization due to missing DB functions');
          // TODO: Re-enable after database setup
          // for (const wallet of userWallets) {
          //   try {
          //     await (supabase as any).rpc('initialize_multi_network_wallet', {
          //       wallet_id: wallet.id
          //     });
          //   } catch (error) {
          //     console.error('Failed to initialize multi-network support for wallet:', wallet.id, error);
          //   }
          // }
        }
      } catch (error) {
        console.error('Failed to fetch wallets:', error);
        showToast({
          title: "Error",
          description: "Failed to load wallets",
          variant: "destructive"
        });
      }
    }
  }, [userId, showToast]);

  // Refresh balances function
  const refreshBalances = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      console.log('🔄 Manually refreshing wallet balances...');
      
      await WalletService.updateWalletBalances(userId);
      
      // Re-fetch wallets with updated balances
      const userWallets = await WalletService.getUserWallets(userId);
      setWallets(userWallets);
      
      showToast({
        title: "Balances Updated! 🎉",
        description: "Wallet balances have been refreshed from blockchain",
      });
    } catch (error) {
      console.error('Manual balance refresh failed:', error);
      showToast({
        title: "Update Failed",
        description: "Failed to refresh balances. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [userId, showToast]);

  // Initial load effect
  useEffect(() => {
    const fetchWalletsInitial = async () => {
      if (userId) {
        try {
          setLoading(true);
          
          // Call the main fetchWallets function
          await fetchWallets(true); // true = initial load
        } catch (error) {
          console.error('Failed to fetch wallets:', error);
          showToast({
            title: "Error",
            description: "Failed to load wallets",
            variant: "destructive"
          });
        } finally {
          setLoading(false);
        }
      }
    };

    fetchWalletsInitial();
  }, [userId, fetchWallets, showToast]);

  // Auto-refresh effect
  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(async () => {
      try {
        console.log('🔄 Auto-refreshing wallet balances...');
        await WalletService.updateWalletBalances(userId);
        await fetchWallets(false); // false = auto-refresh, don't reset network
        console.log('🔍 Auto-refresh completed');
      } catch (error) {
        console.error('Auto-balance refresh failed:', error);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [userId, fetchWallets]);

  return {
    wallets,
    loading,
    refreshBalances,
    fetchWallets
  };
};






