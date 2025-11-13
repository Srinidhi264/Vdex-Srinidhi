// Blockchain Configuration for V-D-DEX
export const BLOCKCHAIN_CONFIG = {
  // WalletConnect Configuration
  WALLET_CONNECT: {
    PROJECT_ID: import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || 'b9f5ce2b4e7dd4af2804140a550708c3',
    METADATA: {
      name: import.meta.env.VITE_APP_NAME || 'V-DEX',
      description: 'Advanced DEX Trading Platform',
      url: import.meta.env.VITE_APP_URL || window.location.origin,
      icons: [import.meta.env.VITE_APP_ICON_URL || `${window.location.origin}/icon.png`]
    }
  },

  // App Configuration
  APP: {
    NAME: import.meta.env.VITE_APP_NAME || 'V-DEX',
    LOGO_URL: import.meta.env.VITE_APP_LOGO_URL || `${window.location.origin}/logo.png`,
    ICON_URL: import.meta.env.VITE_APP_ICON_URL || `${window.location.origin}/icon.png`
  },

  // RPC URLs (Optional - for custom networks)
  RPC_URLS: {
    MAINNET: import.meta.env.VITE_MAINNET_RPC_URL || undefined,
    SEPOLIA: import.meta.env.VITE_SEPOLIA_RPC_URL || undefined,
    POLYGON: import.meta.env.VITE_POLYGON_RPC_URL || undefined,
    BSC: import.meta.env.VITE_BSC_RPC_URL || undefined,
    ARBITRUM: import.meta.env.VITE_ARBITRUM_RPC_URL || undefined
  },

  // Supported Networks
  SUPPORTED_NETWORKS: [
    'mainnet',
    'sepolia', 
    'polygon',
    'bsc',
    'arbitrum'
  ],

  // Default Network
  DEFAULT_NETWORK: 'mainnet'
};

// Environment validation
export const validateBlockchainConfig = () => {
  const warnings = [];
  
  if (!BLOCKCHAIN_CONFIG.WALLET_CONNECT.PROJECT_ID || 
      BLOCKCHAIN_CONFIG.WALLET_CONNECT.PROJECT_ID === 'YOUR_WALLET_CONNECT_PROJECT_ID') {
    warnings.push('WalletConnect Project ID not configured. Please set VITE_WALLET_CONNECT_PROJECT_ID in your environment variables.');
    warnings.push('For development, you can use a test project ID from https://cloud.walletconnect.com/');
  }

  if (warnings.length > 0) {
    console.warn('Blockchain Configuration Warnings:', warnings);
  }

  return warnings.length === 0;
};
