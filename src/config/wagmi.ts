import { createConfig, http } from 'wagmi'
import { mainnet, sepolia, polygon, bsc, arbitrum } from 'wagmi/chains'
import { 
  metaMask, 
  walletConnect, 
  coinbaseWallet, 
  injected
} from '@wagmi/connectors'
import { BLOCKCHAIN_CONFIG } from './blockchain'

// Configure wallet connectors
const connectors = [
  metaMask(),
  walletConnect({
    projectId: BLOCKCHAIN_CONFIG.WALLET_CONNECT.PROJECT_ID,
    metadata: BLOCKCHAIN_CONFIG.WALLET_CONNECT.METADATA,
    showQrModal: true,
    qrModalOptions: {
      themeMode: 'dark',
      themeVariables: {
        '--w3m-z-index': '9999',
        '--w3m-accent-color': '#E66B2D',
        '--w3m-background-color': '#0D0D0D'
      },
      enableExplorer: true,
      explorerRecommendedWalletIds: 'NONE' // Show all wallets
    }
  }),
  coinbaseWallet({
    appName: BLOCKCHAIN_CONFIG.APP.NAME,
    appLogoUrl: BLOCKCHAIN_CONFIG.APP.LOGO_URL
  }),
  injected()
]

// Configure supported chains
const chains = [mainnet, sepolia, polygon, bsc, arbitrum]

// Create Wagmi configuration
export const wagmiConfig = createConfig({
  chains,
  connectors,
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
    [polygon.id]: http(),
    [bsc.id]: http(),
    [arbitrum.id]: http(),
  },
})

// Export chains for use in components
export { chains }

// Export connectors for use in components
export { connectors }
