import { useState, useEffect, useCallback } from 'react';
import { EXTENDED_NETWORKS, getNetworkById, getSupportedNetworkIds } from '@/config/networks-extended';
import { ALCHEMY_CONFIG } from '@/config/alchemy';

export interface NetworkManagerState {
  selectedNetwork: string;
  availableNetworks: string[];
  isNetworkSupported: (networkId: string) => boolean;
  getNetworkInfo: (networkId: string) => any;
  switchNetwork: (networkId: string) => void;
  getNetworkSymbol: (networkId: string) => string;
  getNetworkColor: (networkId: string) => string;
  getNetworkExplorerUrl: (networkId: string) => string;
}

export const useNetworkManager = (initialNetwork: string = 'ethereum') => {
  const [selectedNetwork, setSelectedNetwork] = useState(initialNetwork);
  const [availableNetworks] = useState(getSupportedNetworkIds());

  // Check if a network is supported
  const isNetworkSupported = useCallback((networkId: string): boolean => {
    return availableNetworks.includes(networkId);
  }, [availableNetworks]);

  // Get network information
  const getNetworkInfo = useCallback((networkId: string) => {
    return getNetworkById(networkId);
  }, []);

  // Switch to a different network
  const switchNetwork = useCallback((networkId: string) => {
    if (isNetworkSupported(networkId)) {
      setSelectedNetwork(networkId);
    } else {
      console.warn(`Network ${networkId} is not supported`);
    }
  }, [isNetworkSupported]);

  // Get network symbol
  const getNetworkSymbol = useCallback((networkId: string): string => {
    const network = getNetworkById(networkId);
    return network?.symbol || 'ETH';
  }, []);

  // Get network color
  const getNetworkColor = useCallback((networkId: string): string => {
    const network = getNetworkById(networkId);
    return network?.color || 'bg-gray-500';
  }, []);

  // Get network explorer URL
  const getNetworkExplorerUrl = useCallback((networkId: string): string => {
    const network = getNetworkById(networkId);
    return network?.explorerUrl || '';
  }, []);

  // Get RPC URL for a network
  const getRpcUrl = useCallback((networkId: string): string => {
    try {
      return ALCHEMY_CONFIG.getRpcUrl(networkId);
    } catch (error) {
      console.error(`Failed to get RPC URL for ${networkId}:`, error);
      return '';
    }
  }, []);

  // Get WebSocket URL for a network
  const getWebSocketUrl = useCallback((networkId: string): string | null => {
    try {
      return ALCHEMY_CONFIG.getWebSocketRpcUrl(networkId);
    } catch (error) {
      console.error(`Failed to get WebSocket URL for ${networkId}:`, error);
      return null;
    }
  }, []);

  // Check if network supports WebSocket
  const supportsWebSocket = useCallback((networkId: string): boolean => {
    return ALCHEMY_CONFIG.supportsWebSocket(networkId);
  }, []);

  // Get all networks by category
  const getNetworksByCategory = useCallback((category: 'mainnets' | 'testnets' | 'l2s' | 'evm') => {
    switch (category) {
      case 'mainnets':
        return EXTENDED_NETWORKS.filter(network => !network.isTestnet);
      case 'testnets':
        return EXTENDED_NETWORKS.filter(network => network.isTestnet);
      case 'l2s':
        return EXTENDED_NETWORKS.filter(network => 
          ['optimism', 'optimism-sepolia', 'base', 'base-sepolia', 'arbitrum', 'arbitrum-sepolia'].includes(network.id)
        );
      case 'evm':
        return EXTENDED_NETWORKS.filter(network => 
          !['ethereum', 'ethereum-sepolia'].includes(network.id)
        );
      default:
        return EXTENDED_NETWORKS;
    }
  }, []);

  // Get current network info
  const currentNetwork = getNetworkById(selectedNetwork);

  return {
    selectedNetwork,
    availableNetworks,
    currentNetwork,
    isNetworkSupported,
    getNetworkInfo,
    switchNetwork,
    getNetworkSymbol,
    getNetworkColor,
    getNetworkExplorerUrl,
    getRpcUrl,
    getWebSocketUrl,
    supportsWebSocket,
    getNetworksByCategory
  };
};
