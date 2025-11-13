import { NetworkType } from '../types';
import { ALCHEMY_CONFIG } from '@/config/alchemy';
import { BITCOIN_NETWORKS } from '@/services/bitcoin/BitcoinNetworks';

export const SUPPORTED_NETWORKS: NetworkType[] = [
  {
    id: 'ethereum',
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: 1,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('ethereum'),
    explorerUrl: 'https://etherscan.io',
    isTestnet: false,
    color: 'bg-blue-500'
  },
  {
    id: 'ethereum-sepolia',
    name: 'Ethereum Sepolia',
    symbol: 'ETH',
    chainId: 11155111,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('ethereum-sepolia'),
    explorerUrl: 'https://sepolia.etherscan.io',
    isTestnet: true,
    color: 'bg-blue-400'
  },
  {
    id: 'ethereum-goerli',
    name: 'Ethereum Goerli',
    symbol: 'ETH',
    chainId: 5,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('ethereum-goerli'),
    explorerUrl: 'https://goerli.etherscan.io',
    isTestnet: true,
    color: 'bg-blue-300'
  },
  {
    id: 'polygon',
    name: 'Polygon',
    symbol: 'POL',
    chainId: 137,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('polygon'),
    explorerUrl: 'https://polygonscan.com',
    isTestnet: false,
    color: 'bg-purple-500'
  },
  {
    id: 'polygon-amoy',
    name: 'Polygon Amoy',
    symbol: 'POL',
    chainId: 80002,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('polygon-amoy'),
    explorerUrl: 'https://amoy.polygonscan.com',
    isTestnet: true,
    color: 'bg-purple-400'
  },
  {
    id: 'bsc',
    name: 'BNB Smart Chain',
    symbol: 'BNB',
    chainId: 56,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('bsc'),
    explorerUrl: 'https://bscscan.com',
    isTestnet: false,
    color: 'bg-yellow-500'
  },
  {
    id: 'bsc-testnet',
    name: 'BNB Smart Chain Testnet',
    symbol: 'tBNB',
    chainId: 97,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('bsc-testnet'),
    explorerUrl: 'https://testnet.bscscan.com',
    isTestnet: true,
    color: 'bg-yellow-400'
  },
  {
    id: 'arbitrum',
    name: 'Arbitrum One',
    symbol: 'ETH',
    chainId: 42161,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('arbitrum'),
    explorerUrl: 'https://arbiscan.io',
    isTestnet: false,
    color: 'bg-blue-600'
  },
  {
    id: 'arbitrum-sepolia',
    name: 'Arbitrum Sepolia',
    symbol: 'ETH',
    chainId: 421614,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('arbitrum-sepolia'),
    explorerUrl: 'https://sepolia.arbiscan.io',
    isTestnet: true,
    color: 'bg-blue-500'
  },
  {
    id: 'optimism',
    name: 'Optimism',
    symbol: 'ETH',
    chainId: 10,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('optimism'),
    explorerUrl: 'https://optimistic.etherscan.io',
    isTestnet: false,
    color: 'bg-red-500'
  },
  {
    id: 'optimism-sepolia',
    name: 'Optimism Sepolia',
    symbol: 'ETH',
    chainId: 11155420,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('optimism-sepolia'),
    explorerUrl: 'https://sepolia-optimism.etherscan.io',
    isTestnet: true,
    color: 'bg-red-400'
  },
  {
    id: 'base',
    name: 'Base',
    symbol: 'ETH',
    chainId: 8453,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('base'),
    explorerUrl: 'https://basescan.org',
    isTestnet: false,
    color: 'bg-blue-600'
  },
  {
    id: 'base-sepolia',
    name: 'Base Sepolia',
    symbol: 'ETH',
    chainId: 84532,
    rpcUrl: ALCHEMY_CONFIG.getRpcUrl('base-sepolia'),
    explorerUrl: 'https://sepolia.basescan.org',
    isTestnet: true,
    color: 'bg-blue-500'
  }
];

export const DEFAULT_NETWORK = SUPPORTED_NETWORKS[0]; // Ethereum mainnet

export const getNetworkById = (id: string): NetworkType | undefined => {
  return SUPPORTED_NETWORKS.find(network => network.id === id);
};

export const getNetworkByChainId = (chainId: number): NetworkType | undefined => {
  return SUPPORTED_NETWORKS.find(network => network.chainId === chainId);
};

export const getAllNetworks = (): NetworkType[] => {
  // Convert Bitcoin networks to NetworkType format and combine with EVM networks
  const bitcoinNetworks: NetworkType[] = BITCOIN_NETWORKS.map(btcNetwork => ({
    id: btcNetwork.id,
    name: btcNetwork.name,
    symbol: btcNetwork.symbol,
    chainId: 0, // Bitcoin doesn't use chainId
    rpcUrl: btcNetwork.rpcUrl,
    explorerUrl: btcNetwork.explorerUrl,
    isTestnet: btcNetwork.testnet,
    color: btcNetwork.color
  }));
  
  return [...SUPPORTED_NETWORKS, ...bitcoinNetworks];
};
