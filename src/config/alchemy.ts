// Alchemy API Configuration
// Replace YOUR_ALCHEMY_API_KEY with your actual Alchemy API key
export const ALCHEMY_CONFIG = {
  API_KEY: 'IPxJpELZKo_6mOQ946QK4',
  
  // RPC URLs for different networks
  RPC_URLS: {
    // Ethereum
    'ethereum': 'https://eth-mainnet.g.alchemy.com/v2',
    'ethereum-sepolia': 'https://eth-sepolia.g.alchemy.com/v2',
    'ethereum-goerli': 'https://eth-goerli.g.alchemy.com/v2',
    
    // Polygon
    'polygon': 'https://polygon-mainnet.g.alchemy.com/v2',
    'polygon-amoy': 'https://polygon-amoy.g.alchemy.com/v2',
    
    // Arbitrum
    'arbitrum': 'https://arb-mainnet.g.alchemy.com/v2',
    'arbitrum-sepolia': 'https://arb-sepolia.g.alchemy.com/v2',
    
    // BNB Smart Chain (Alchemy supported)
    'bsc': 'https://bnb-mainnet.g.alchemy.com/v2',
    'bsc-testnet': 'https://bnb-testnet.g.alchemy.com/v2',
    
    // Optimism (Alchemy supported)
    'optimism': 'https://opt-mainnet.g.alchemy.com/v2',
    'optimism-sepolia': 'https://opt-sepolia.g.alchemy.com/v2',
    
    // Base (Alchemy supported)
    'base': 'https://base-mainnet.g.alchemy.com/v2',
    'base-sepolia': 'https://base-sepolia.g.alchemy.com/v2'
  },

  // ✅ WEBSOCKET RPC URLs for real-time blockchain events
  WEBSOCKET_RPC_URLS: {
    // Ethereum WebSocket endpoints
    'ethereum': 'wss://eth-mainnet.g.alchemy.com/v2',
    'ethereum-sepolia': 'wss://eth-sepolia.g.alchemy.com/v2',
    'ethereum-goerli': 'wss://eth-goerli.g.alchemy.com/v2',
    
    // Polygon WebSocket endpoints
    'polygon': 'wss://polygon-mainnet.g.alchemy.com/v2',
    'polygon-amoy': 'wss://polygon-amoy.g.alchemy.com/v2',
    
    // Arbitrum WebSocket endpoints
    'arbitrum': 'wss://arb-mainnet.g.alchemy.com/v2',
    'arbitrum-sepolia': 'wss://arb-sepolia.g.alchemy.com/v2',
    
    // BNB Smart Chain WebSocket endpoints
    'bsc': 'wss://bnb-mainnet.g.alchemy.com/v2',
    'bsc-testnet': 'wss://bnb-testnet.g.alchemy.com/v2',
    
    // Optimism WebSocket endpoints
    'optimism': 'wss://opt-mainnet.g.alchemy.com/v2',
    'optimism-sepolia': 'wss://opt-sepolia.g.alchemy.com/v2',
    
    // Base WebSocket endpoints
    'base': 'wss://base-mainnet.g.alchemy.com/v2',
    'base-sepolia': 'wss://base-sepolia.g.alchemy.com/v2'
  },
  
  // Get full RPC URL for a network
  getRpcUrl: (networkId: string): string => {
    const baseUrl = ALCHEMY_CONFIG.RPC_URLS[networkId as keyof typeof ALCHEMY_CONFIG.RPC_URLS];
    if (!baseUrl) {
      throw new Error(`Unsupported network: ${networkId}`);
    }
    
    // For Alchemy networks, append API key
    if (baseUrl.includes('alchemy.com')) {
      return `${baseUrl}/${ALCHEMY_CONFIG.API_KEY}`;
    }
    
    // For non-Alchemy networks, return as-is
    return baseUrl;
  },

  // ✅ Get WebSocket RPC URL for Alchemy networks
  getWebSocketRpcUrl: (networkId: string): string | null => {
    const wsBaseUrl = ALCHEMY_CONFIG.WEBSOCKET_RPC_URLS[networkId as keyof typeof ALCHEMY_CONFIG.WEBSOCKET_RPC_URLS];
    if (!wsBaseUrl) {
      return null; // Network doesn't support WebSocket
    }
    
    // Append API key for Alchemy WebSocket
    return `${wsBaseUrl}/${ALCHEMY_CONFIG.API_KEY}`;
  },

  // ✅ Check if network supports WebSocket
  supportsWebSocket: (networkId: string): boolean => {
    return ALCHEMY_CONFIG.WEBSOCKET_RPC_URLS[networkId as keyof typeof ALCHEMY_CONFIG.WEBSOCKET_RPC_URLS] !== null;
  }
};

// Gas settings for different networks
export const GAS_SETTINGS = {
  'ethereum': {
    slow: { maxFeePerGas: '20', maxPriorityFeePerGas: '2' },
    medium: { maxFeePerGas: '30', maxPriorityFeePerGas: '3' },
    fast: { maxFeePerGas: '50', maxPriorityFeePerGas: '5' }
  },
  'ethereum-sepolia': {
    slow: { maxFeePerGas: '20', maxPriorityFeePerGas: '2' },
    medium: { maxFeePerGas: '30', maxPriorityFeePerGas: '3' },
    fast: { maxFeePerGas: '50', maxPriorityFeePerGas: '5' }
  },
  'ethereum-goerli': {
    slow: { maxFeePerGas: '20', maxPriorityFeePerGas: '2' },
    medium: { maxFeePerGas: '30', maxPriorityFeePerGas: '3' },
    fast: { maxFeePerGas: '50', maxPriorityFeePerGas: '5' }
  },
  'polygon': {
    slow: { maxFeePerGas: '30', maxPriorityFeePerGas: '30' },
    medium: { maxFeePerGas: '50', maxPriorityFeePerGas: '50' },
    fast: { maxFeePerGas: '100', maxPriorityFeePerGas: '100' }
  },
  'polygon-amoy': {
    slow: { maxFeePerGas: '30', maxPriorityFeePerGas: '30' },
    medium: { maxFeePerGas: '50', maxPriorityFeePerGas: '50' },
    fast: { maxFeePerGas: '100', maxPriorityFeePerGas: '100' }
  },
  'arbitrum': {
    slow: { maxFeePerGas: '0.1', maxPriorityFeePerGas: '0.01' },
    medium: { maxFeePerGas: '0.2', maxPriorityFeePerGas: '0.02' },
    fast: { maxFeePerGas: '0.5', maxPriorityFeePerGas: '0.05' }
  },
  'arbitrum-sepolia': {
    slow: { maxFeePerGas: '0.1', maxPriorityFeePerGas: '0.01' },
    medium: { maxFeePerGas: '0.2', maxPriorityFeePerGas: '0.02' },
    fast: { maxFeePerGas: '0.5', maxPriorityFeePerGas: '0.05' }
  },
  'bsc': {
    slow: { gasPrice: '5000000000' }, // 5 Gwei
    medium: { gasPrice: '7000000000' }, // 7 Gwei
    fast: { gasPrice: '10000000000' } // 10 Gwei
  },
  'bsc-testnet': {
    slow: { gasPrice: '10000000000' }, // 10 Gwei
    medium: { gasPrice: '15000000000' }, // 15 Gwei
    fast: { gasPrice: '20000000000' } // 20 Gwei
  },
  'optimism': {
    slow: { maxFeePerGas: '0.001', maxPriorityFeePerGas: '0.0001' },
    medium: { maxFeePerGas: '0.002', maxPriorityFeePerGas: '0.0002' },
    fast: { maxFeePerGas: '0.005', maxPriorityFeePerGas: '0.0005' }
  },
  'optimism-sepolia': {
    slow: { maxFeePerGas: '0.001', maxPriorityFeePerGas: '0.0001' },
    medium: { maxFeePerGas: '0.002', maxPriorityFeePerGas: '0.0002' },
    fast: { maxFeePerGas: '0.005', maxPriorityFeePerGas: '0.0005' }
  },
  'base': {
    slow: { maxFeePerGas: '0.001', maxPriorityFeePerGas: '0.0001' },
    medium: { maxFeePerGas: '0.002', maxPriorityFeePerGas: '0.0002' },
    fast: { maxFeePerGas: '0.005', maxPriorityFeePerGas: '0.0005' }
  },
  'base-sepolia': {
    slow: { maxFeePerGas: '0.001', maxPriorityFeePerGas: '0.0001' },
    medium: { maxFeePerGas: '0.002', maxPriorityFeePerGas: '0.0002' },
    fast: { maxFeePerGas: '0.005', maxPriorityFeePerGas: '0.0005' }
  }
};