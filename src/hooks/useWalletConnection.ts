import { useState, useEffect, useCallback } from 'react';
import { useAccount, useConnect, useDisconnect, useBalance, useChainId, useSwitchChain } from 'wagmi';
import { toast } from '@/components/ui/use-toast';
import { validateBlockchainConfig } from '@/config/blockchain';

export interface WalletConnectionState {
  isConnected: boolean;
  isConnecting: boolean;
  isDisconnecting: boolean;
  address?: string;
  chainId?: number;
  balance?: any;
  error?: string;
  isForcedDisconnected?: boolean;
}

export const useWalletConnection = () => {
  const [connectionState, setConnectionState] = useState<WalletConnectionState>({
    isConnected: false,
    isConnecting: false,
    isDisconnecting: false,
  });

  // Wagmi hooks
  const { address, isConnected, isConnecting } = useAccount();
  const { connect, error: connectError } = useConnect();
  const { disconnect, isPending: isDisconnecting } = useDisconnect();
  const chainId = useChainId();
  const { chains, switchChain, isPending: isSwitching } = useSwitchChain();
  const { data: balance, refetch: refetchBalance } = useBalance({
    address,
    watch: true,
  });



  // Validate blockchain configuration on mount
  useEffect(() => {
    validateBlockchainConfig();
  }, []);

  // Update connection state when wagmi state changes
  useEffect(() => {
    console.log('🔍 DEBUG: Wagmi state changed:', { isConnected, isConnecting, isDisconnecting, address });
    
    // If we're in a forced disconnected state, don't let wagmi override it
    if (connectionState.isForcedDisconnected) {
      console.log('🔍 DEBUG: Preventing wagmi from overriding forced disconnect state');
      return;
    }
    
    setConnectionState(prev => ({
      ...prev,
      isConnected,
      isConnecting,
      isDisconnecting,
      address: address || undefined,
      chainId: chainId,
      balance: balance || undefined,
      error: connectError?.message || undefined,
    }));
  }, [isConnected, isConnecting, isDisconnecting, address, chainId, balance, connectError?.message, connectionState.isConnected, connectionState.address]);

  // Force reset connection state when wagmi disconnects
  useEffect(() => {
    if (!isConnected && !isConnecting && !isDisconnecting) {
      setConnectionState({
        isConnected: false,
        isConnecting: false,
        isDisconnecting: false,
        address: undefined,
        chainId: undefined,
        balance: undefined,
        error: undefined,
        isForcedDisconnected: false
      });
    }
  }, [isConnected, isConnecting, isDisconnecting]);

  // Aggressive state reset when disconnecting
  useEffect(() => {
    if (isDisconnecting) {
      // Force reset state immediately when disconnecting starts
      setConnectionState({
        isConnected: false,
        isConnecting: false,
        isDisconnecting: false,
        address: undefined,
        chainId: undefined,
        balance: undefined,
        error: undefined,
        isForcedDisconnected: true
      });
    }
  }, [isDisconnecting]);

  // Reset disconnecting state when wagmi confirms disconnection
  useEffect(() => {
    if (!isConnected && connectionState.isDisconnecting) {
      setConnectionState(prev => ({ ...prev, isDisconnecting: false }));
    }
  }, [isConnected, connectionState.isDisconnecting]);

  // Add timeout to prevent stuck connecting state
  useEffect(() => {
    if (isConnecting) {
      const timeout = setTimeout(() => {
        setConnectionState(prev => ({ ...prev, isConnecting: false }));
      }, 30000); // 30 second timeout for better wallet compatibility

      return () => clearTimeout(timeout);
    }
  }, [isConnecting]);



  // Handle wallet connection
  const handleConnect = useCallback(async (connector: any) => {
    try {
      setConnectionState(prev => ({ ...prev, isConnecting: true, error: undefined }));
      
      // Wait for the actual connection to complete
      await connect({ connector });
      
      // Wait a bit for wagmi to update its state after user approval
      // This ensures the toast only shows after the user has actually approved in their wallet
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Get the current connection state to check if we're actually connected
      // Don't rely on stale closure values
      const currentState = await new Promise<boolean>((resolve) => {
        // Check multiple times to ensure we get the updated state
        let attempts = 0;
        const checkConnection = () => {
          attempts++;
          console.log(`🔍 DEBUG: Connection check attempt ${attempts}:`, { 
            isConnected, 
            address, 
            connectionState: connectionState.isConnected 
          });
          
          if (isConnected && address) {
            resolve(true);
          } else if (attempts < 10) { // Try up to 10 times (10 seconds)
            setTimeout(checkConnection, 1000);
          } else {
            resolve(false);
          }
        };
        checkConnection();
      });
      
      if (currentState) {
        // Refetch balance after connection
        await refetchBalance();
        
        toast({
          title: "Wallet Connected!",
          description: `Successfully connected to ${connector.name}`,
          variant: "default",
        });
      } else {
        // If still not connected, the user probably rejected the connection
        console.log('Connection was not completed - user may have rejected');
      }
      
    } catch (error) {
      console.error('Connection error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to connect wallet';
      
      setConnectionState(prev => ({ ...prev, error: errorMessage }));
      
      toast({
        title: "Connection Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setConnectionState(prev => ({ ...prev, isConnecting: false }));
    }
  }, [connect, refetchBalance, isConnected, address, connectionState.isConnected]);

  // Handle wallet disconnection
  const handleDisconnect = useCallback(async () => {
    console.log('🔍 DEBUG: handleDisconnect called');
    console.log('🔍 DEBUG: disconnect function:', disconnect);
    console.log('🔍 DEBUG: typeof disconnect:', typeof disconnect);
    
    try {
      console.log('🔍 DEBUG: Starting disconnection process');
      
      // Immediately reset ALL connection state for instant UI response
      setConnectionState({
        isConnected: false,
        isConnecting: false,
        isDisconnecting: false,
        address: undefined,
        chainId: undefined,
        balance: undefined,
        error: undefined,
        isForcedDisconnected: true
      });
      
      console.log('🔍 DEBUG: Local state reset complete');
      
      // Show disconnection toast immediately
      toast({
        title: "Wallet Disconnected",
        description: "Your wallet has been disconnected",
        variant: "default",
      });
      
      console.log('🔍 DEBUG: Toast shown');
      
      // Force disconnect from wagmi - don't wait for it
      if (disconnect && typeof disconnect === 'function') {
        console.log('🔍 DEBUG: Calling wagmi disconnect');
        try {
          await disconnect();
          console.log('🔍 DEBUG: Wagmi disconnect completed successfully');
          
          // Force the state to remain disconnected for a few seconds
          // This prevents wagmi from immediately reconnecting
          setTimeout(() => {
            console.log('🔍 DEBUG: Forcing disconnection state to persist');
            setConnectionState(prev => ({
              ...prev,
              isConnected: false,
              isConnecting: false,
              isDisconnecting: false,
              address: undefined,
              chainId: undefined,
              balance: undefined,
              error: undefined
            }));
          }, 100);
          
          // After 5 seconds, allow wagmi to take control again
          // This prevents the state from being permanently stuck
          setTimeout(() => {
            console.log('🔍 DEBUG: Releasing forced disconnect state, allowing wagmi to control');
            setConnectionState(prev => ({
              ...prev,
              isForcedDisconnected: false
            }));
          }, 5000);
          
        } catch (error) {
          console.error('🔍 DEBUG: Wagmi disconnect error:', error);
        }
      } else {
        console.warn('🔍 DEBUG: Wagmi disconnect function not available - this is normal during initialization');
      }
      
      console.log('🔍 DEBUG: Disconnection process complete');
      
    } catch (error) {
      console.error('🔍 DEBUG: Disconnection error:', error);
      // Don't show error toast - just log it for debugging
    }
  }, [disconnect]);

  // Handle network switching
  const handleSwitchNetwork = useCallback(async (targetChainId: number) => {
    try {
      if (!switchChain) {
        throw new Error('Network switching not supported');
      }

      await switchChain({ chainId: targetChainId });
      
      const targetChain = chains.find(c => c.id === targetChainId);
      toast({
        title: "Network Switched",
        description: `Switched to ${targetChain?.name || 'Unknown Network'}`,
        variant: "default",
      });

      // Refetch balance after network switch
      await refetchBalance();
      
    } catch (error) {
      console.error('Network switch error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to switch network';
      
      toast({
        title: "Network Switch Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [switchChain, chains, refetchBalance]);

  // Copy address to clipboard
  const copyAddress = useCallback(async () => {
    if (address) {
      try {
        await navigator.clipboard.writeText(address);
        toast({
          title: "Address Copied!",
          description: "Wallet address copied to clipboard",
          variant: "default",
        });
      } catch (error) {
        toast({
          title: "Copy Failed",
          description: "Failed to copy address",
          variant: "destructive",
        });
      }
    }
  }, [address]);

  // Format address for display
  const formatAddress = useCallback((addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  }, []);

  // Format balance for display
  const formatBalance = useCallback((bal: any) => {
    if (!bal) return '0.00';
    return parseFloat(bal.formatted).toFixed(4);
  }, []);

  // Get current chain info
  const getCurrentChain = useCallback(() => {
    return chains.find(c => c.id === chainId);
  }, [chains, chainId]);

  // Get supported chains
  const getSupportedChains = useCallback(() => {
    return chains;
  }, [chains]);

  // Check if wallet is ready
  const isWalletReady = useCallback(() => {
    return isConnected && address && chainId;
  }, [isConnected, address, chainId]);

  const returnValue = {
    // State
    ...connectionState,
    
    // Actions
    connect: handleConnect,
    disconnect: handleDisconnect, // Always return the function, let it handle wagmi readiness
    switchNetwork: handleSwitchNetwork,
    copyAddress,
    refetchBalance,
    
    // Utilities
    formatAddress,
    formatBalance,
    getCurrentChain,
    getSupportedChains,
    isWalletReady,
    
    // Raw wagmi data
    balance,
    chain: getCurrentChain(),
    chains,
    isSwitching,
    
    // Expose wagmi functions directly for component use
    wagmiDisconnect: disconnect,
  };

  console.log('🔍 DEBUG: Hook returning:', {
    disconnect: typeof returnValue.disconnect,
    handleDisconnect: typeof handleDisconnect,
    wagmiDisconnect: typeof returnValue.wagmiDisconnect
  });

  return returnValue;
};
