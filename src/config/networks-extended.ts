import { ALCHEMY_CONFIG } from './alchemy';

export interface ExtendedNetwork {
  id: string;
  name: string;
  symbol: string;
  chainId: number;
  rpcUrl: string;
  wsUrl: string;
  explorerUrl: string;
  isTestnet: boolean;
  color: string;
  icon?: string;
  iconComponent?: string; // Component name for crypto-icons-svg
  description?: string;
  features?: string[];
}

// Extended network configurations including Optimism and Base
export const EXTENDED_NETWORKS: ExtendedNetwork[] = [
  // Existing networks
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: 1,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('ethereum'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('ethereum'),
    explorerUrl: 'https://etherscan.io',
    isTestnet: false,
    color: 'bg-blue-500',
    icon: '🔷',
    iconComponent: 'EthIcon',
    iconComponent: 'EthIcon',
    description: 'The original smart contract platform',
    features: ['EIP-1559', 'Smart Contracts', 'DeFi']
  },
  {
    id: 'ethereum-sepolia',
    name: 'Ethereum Sepolia',
    symbol: 'ETH',
    chainId: 11155111,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('ethereum-sepolia'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('ethereum-sepolia'),
    explorerUrl: 'https://sepolia.etherscan.io',
    isTestnet: true,
    color: 'bg-blue-400',
    icon: '🔷',
    iconComponent: 'EthIcon',
    description: 'Ethereum testnet for development',
    features: ['Testnet', 'Free ETH', 'Development']
  },
  {
    id: 'polygon',
    name: 'Polygon',
    symbol: 'MATIC',
    chainId: 137,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('polygon'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('polygon'),
    explorerUrl: 'https://polygonscan.com',
    isTestnet: false,
    color: 'bg-purple-500',
    icon: '🔷',
    iconComponent: 'PolygonIcon',
    description: 'Ethereum scaling solution',
    features: ['Low Fees', 'Fast Transactions', 'EVM Compatible']
  },
  {
    id: 'polygon-amoy',
    name: 'Polygon Amoy',
    symbol: 'MATIC',
    chainId: 80002,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('polygon-amoy'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('polygon-amoy'),
    explorerUrl: 'https://amoy.polygonscan.com',
    isTestnet: true,
    color: 'bg-purple-400',
    icon: '🔷',
    iconComponent: 'PolygonIcon',
    description: 'Polygon testnet for development',
    features: ['Testnet', 'Free MATIC', 'Development']
  },
  {
    id: 'bsc',
    name: 'BNB Smart Chain',
    symbol: 'BNB',
    chainId: 56,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('bsc'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('bsc'),
    explorerUrl: 'https://bscscan.com',
    isTestnet: false,
    color: 'bg-yellow-500',
    icon: '🔷',
    iconComponent: 'BscIcon',
    description: 'Binance Smart Chain',
    features: ['Low Fees', 'Fast Transactions', 'BSC Ecosystem']
  },
  {
    id: 'bsc-testnet',
    name: 'BSC Testnet',
    symbol: 'tBNB',
    chainId: 97,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('bsc-testnet'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('bsc-testnet'),
    explorerUrl: 'https://testnet.bscscan.com',
    isTestnet: true,
    color: 'bg-yellow-400',
    icon: '🔷',
    iconComponent: 'BscIcon',
    description: 'BSC testnet for development',
    features: ['Testnet', 'Free tBNB', 'Development']
  },
  {
    id: 'arbitrum',
    name: 'Arbitrum One',
    symbol: 'ETH',
    chainId: 42161,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('arbitrum'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('arbitrum'),
    explorerUrl: 'https://arbiscan.io',
    isTestnet: false,
    color: 'bg-cyan-500',
    icon: '🔷',
    iconComponent: 'ArbitrumIcon',
    description: 'Optimistic rollup for Ethereum',
    features: ['Optimistic Rollup', 'Low Fees', 'EVM Compatible']
  },
  {
    id: 'arbitrum-sepolia',
    name: 'Arbitrum Sepolia',
    symbol: 'ETH',
    chainId: 421614,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('arbitrum-sepolia'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('arbitrum-sepolia'),
    explorerUrl: 'https://sepolia.arbiscan.io',
    isTestnet: true,
    color: 'bg-cyan-400',
    icon: '🔷',
    iconComponent: 'ArbitrumIcon',
    description: 'Arbitrum testnet for development',
    features: ['Testnet', 'Free ETH', 'Development']
  },
  
  // NEW NETWORKS - Optimism and Base
  {
    id: 'optimism',
    name: 'Optimism',
    symbol: 'ETH',
    chainId: 10,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('optimism'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('optimism'),
    explorerUrl: 'https://optimistic.etherscan.io',
    isTestnet: false,
    color: 'bg-red-500',
    icon: '🔷',
    iconComponent: 'OptimismIcon',
    description: 'Optimistic rollup for Ethereum',
    features: ['Optimistic Rollup', 'Low Fees', 'EVM Compatible', 'OP Stack']
  },
  {
    id: 'optimism-sepolia',
    name: 'Optimism Sepolia',
    symbol: 'ETH',
    chainId: 11155420,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('optimism-sepolia'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('optimism-sepolia'),
    explorerUrl: 'https://sepolia-optimism.etherscan.io',
    isTestnet: true,
    color: 'bg-red-400',
    icon: '🔷',
    iconComponent: 'OptimismIcon',
    description: 'Optimism testnet for development',
    features: ['Testnet', 'Free ETH', 'Development', 'OP Stack']
  },
  {
    id: 'base',
    name: 'Base',
    symbol: 'ETH',
    chainId: 8453,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('base'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('base'),
    explorerUrl: 'https://basescan.org',
    isTestnet: false,
    color: 'bg-blue-600',
    icon: '🔷',
    iconComponent: 'BaseIcon',
    description: 'Coinbase\'s L2 built on OP Stack',
    features: ['OP Stack', 'Coinbase Backed', 'Low Fees', 'EVM Compatible']
  },
  {
    id: 'base-sepolia',
    name: 'Base Sepolia',
    symbol: 'ETH',
    chainId: 84532,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('base-sepolia'),
    wsUrl: ALCHEMY_CONFIG.getWebSocketRpcUrl('base-sepolia'),
    explorerUrl: 'https://sepolia.basescan.org',
    isTestnet: true,
    color: 'bg-blue-500',
    icon: '🔷',
    iconComponent: 'BaseIcon',
    description: 'Base testnet for development',
    features: ['Testnet', 'Free ETH', 'Development', 'OP Stack']
  }
];

// Helper functions
export const getNetworkById = (id: string): ExtendedNetwork | undefined => {
  return EXTENDED_NETWORKS.find(network => network.id === id);
};

export const getNetworksByType = (isTestnet: boolean): ExtendedNetwork[] => {
  return EXTENDED_NETWORKS.filter(network => network.isTestnet === isTestnet);
};

export const getMainnetNetworks = (): ExtendedNetwork[] => {
  return getNetworksByType(false);
};

export const getTestnetNetworks = (): ExtendedNetwork[] => {
  return getNetworksByType(true);
};

export const getSupportedNetworkIds = (): string[] => {
  return EXTENDED_NETWORKS.map(network => network.id);
};

// Network categories for UI
export const NETWORK_CATEGORIES = {
  mainnets: getMainnetNetworks(),
  testnets: getTestnetNetworks(),
  l2s: EXTENDED_NETWORKS.filter(network => 
    ['optimism', 'optimism-sepolia', 'base', 'base-sepolia', 'arbitrum', 'arbitrum-sepolia'].includes(network.id)
  ),
  evm: EXTENDED_NETWORKS.filter(network => 
    !['ethereum', 'ethereum-sepolia'].includes(network.id)
  )
};
