// Main entry point for Wallet Connection Package

// Export all types
export * from './types'

// Export all components
export { default as WalletModal } from './components/WalletModal'
export { WalletConnectorOption, OtherWalletsOption } from './components/WalletConnectorOption'
export { default as Web3Status } from './components/Web3Status'
export { default as ConnectionErrorView } from './components/ConnectionErrorView'

// Export all hooks
export { useConnectWallet } from './hooks/useConnectWallet'
export { useWalletConnectors } from './hooks/useWalletConnectors'
export { useConnectionState } from './hooks/useConnectionState'

// Export all services
export * from './services/ConnectWalletService'

// Export all constants
export * from './constants'

// Export all utilities
export * from './utils'

// Export all assets
export * from './assets'

// Main Wallet Connection component for easy integration
export { default as WalletConnection } from './components/Web3Status'

// Re-export commonly used types for convenience
export type {
  WalletConnectorMeta,
  WagmiWalletConnectorMeta,
  SolanaWalletConnectorMeta,
  CustomWalletConnectorMeta,
  WagmiConnectorDetails,
  SolanaConnectorDetails
} from './types'

// Re-export commonly used constants
export {
  CONNECTION_PROVIDER_IDS,
  ConnectionStatus
} from './constants'

// Re-export commonly used utilities
export {
  isEqualWalletConnectorMetaId,
  getConnectorWithId,
  getConnectorWithIdWithThrow
} from './utils'
