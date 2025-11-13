# Wallet Connection Package

A complete, independent wallet connection functionality package for DEX applications. This package provides all the necessary components, hooks, and services to integrate wallet connection capabilities into your application.

## Features

- **Multi-Wallet Support**: Connect to various wallet types (EVM, Solana, Custom)
- **React Components**: Ready-to-use UI components for wallet connection
- **Custom Hooks**: Easy-to-use hooks for wallet state management
- **TypeScript**: Fully typed for better development experience
- **Independent**: No dependencies on external UI libraries or state management
- **Customizable**: Easy to integrate with your existing design system

## Installation

```bash
npm install wallet-connection-package
# or
yarn add wallet-connection-package
```

## Dependencies

This package requires the following peer dependencies:

```json
{
  "react": ">=18.0.0",
  "react-dom": ">=18.0.0"
}
```

And these runtime dependencies:

```json
{
  "wagmi": "^2.5.7",
  "viem": "^2.7.9",
  "@tanstack/react-query": "^5.77.2",
  "react-i18next": "^13.5.0",
  "i18next": "^23.7.11"
}
```

## Quick Start

### 1. Setup Wagmi Configuration

First, configure Wagmi in your application:

```tsx
import { WagmiProvider, createConfig, http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createWagmiConfig } from 'wagmi'

const config = createConfig({
  chains: [mainnet, sepolia],
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
})

const queryClient = new QueryClient()

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <YourApp />
      </QueryClientProvider>
    </WagmiProvider>
  )
}
```

### 2. Add Wallet Connection Button

```tsx
import { WalletConnection } from 'wallet-connection-package'

function Header() {
  return (
    <header>
      <h1>My DEX</h1>
      <WalletConnection />
    </header>
  )
}
```

### 3. Customize Wallet Modal

```tsx
import { WalletModal } from 'wallet-connection-package'

function CustomWalletModal() {
  return (
    <div className="custom-modal">
      <WalletModal />
    </div>
  )
}
```

## Components

### WalletConnection

The main wallet connection button component that shows connection status and opens the wallet modal.

```tsx
import { WalletConnection } from 'wallet-connection-package'

<WalletConnection />
```

### WalletModal

The wallet selection modal that displays available wallet options.

```tsx
import { WalletModal } from 'wallet-connection-package'

<WalletModal />
```

### WalletConnectorOption

Individual wallet option component for custom wallet lists.

```tsx
import { WalletConnectorOption } from 'wallet-connection-package'

<WalletConnectorOption walletConnectorMeta={walletMeta} />
```

### ConnectionErrorView

Displays connection errors with retry functionality.

```tsx
import { ConnectionErrorView } from 'wallet-connection-package'

<ConnectionErrorView />
```

## Hooks

### useConnectWallet

Hook for connecting to wallets programmatically.

```tsx
import { useConnectWallet } from 'wallet-connection-package'

function MyComponent() {
  const connectWallet = useConnectWallet()
  
  const handleConnect = () => {
    connectWallet(walletConnectorMeta)
  }
  
  return <button onClick={handleConnect}>Connect</button>
}
```

### useWalletConnectors

Hook to get available wallet connectors.

```tsx
import { useWalletConnectors } from 'wallet-connection-package'

function MyComponent() {
  const connectors = useWalletConnectors()
  
  return (
    <div>
      {connectors.map(connector => (
        <div key={connector.name}>{connector.name}</div>
      ))}
    </div>
  )
}
```

### useConnectionState

Hook to access global connection state.

```tsx
import { useConnectionState } from 'wallet-connection-package'

function MyComponent() {
  const connectionState = useConnectionState()
  
  if (connectionState.status === 'pending') {
    return <div>Connecting...</div>
  }
  
  return <div>Ready to connect</div>
}
```

### useAccount

Hook to access wallet account information.

```tsx
import { useAccount } from 'wallet-connection-package'

function MyComponent() {
  const account = useAccount()
  
  if (account.isConnected) {
    return <div>Connected: {account.address}</div>
  }
  
  return <div>Not connected</div>
}
```

## Services

### ConnectWalletService

Service interface for wallet connection operations.

```tsx
import { ConnectWalletService, createConnectWalletService } from 'wallet-connection-package'

const service: ConnectWalletService = createConnectWalletService({
  connectSolanaWallet: async (connector) => { /* Solana connection logic */ },
  connectWagmiWallet: async (connector) => { /* Wagmi connection logic */ },
  connectCustomWalletsMap: {
    'CUSTOM_WALLET': async (connector) => { /* Custom wallet logic */ }
  }
})
```

## Types

### WalletConnectorMeta

Main type for wallet connector metadata.

```tsx
import type { WalletConnectorMeta } from 'wallet-connection-package'

const walletMeta: WalletConnectorMeta = {
  name: 'MetaMask',
  icon: '/metamask-icon.png',
  isInjected: true,
  analyticsWalletType: 'injected',
  wagmi: {
    id: 'metaMask',
    type: 'injected'
  }
}
```

### CustomConnectorId

Type for custom wallet connector IDs.

```tsx
import type { CustomConnectorId } from 'wallet-connection-package'

const customId: CustomConnectorId = 'EMBEDDED_WALLET_CONNECTOR_ID'
```

## Constants

### CONNECTION_PROVIDER_IDS

Predefined constants for wallet connector types.

```tsx
import { CONNECTION_PROVIDER_IDS } from 'wallet-connection-package'

const isInjected = connector.type === CONNECTION_PROVIDER_IDS.INJECTED_CONNECTOR_TYPE
```

### ConnectionStatus

Enum for connection status values.

```tsx
import { ConnectionStatus } from 'wallet-connection-package'

if (status === ConnectionStatus.Pending) {
  // Handle pending connection
}
```

## Utilities

### Wallet Utilities

```tsx
import { 
  isEqualWalletConnectorMetaId, 
  getConnectorWithId,
  getConnectorWithIdWithThrow 
} from 'wallet-connection-package'

// Check if two wallet connectors are equal
const isEqual = isEqualWalletConnectorMetaId(connector1, connector2.id)

// Find connector by ID
const connector = getConnectorWithId(connectors, 'metaMask')

// Find connector by ID (throws if not found)
const connector = getConnectorWithIdWithThrow(connectors, 'metaMask')
```

## Customization

### Custom UI Components

You can customize the UI by creating your own components that use the provided hooks and services:

```tsx
import { useConnectWallet, useWalletConnectors } from 'wallet-connection-package'

function CustomWalletButton() {
  const connectWallet = useConnectWallet()
  const connectors = useWalletConnectors()
  
  return (
    <button 
      className="custom-wallet-button"
      onClick={() => connectWallet(connectors[0])}
    >
      Connect Custom Wallet
    </button>
  )
}
```

### Custom Wallet Integration

Add support for custom wallets by extending the services:

```tsx
import { createConnectWalletService } from 'wallet-connection-package'

const customService = createConnectWalletService({
  connectSolanaWallet: async (connector) => {
    // Your Solana connection logic
  },
  connectWagmiWallet: async (connector) => {
    // Your Wagmi connection logic
  },
  connectCustomWalletsMap: {
    'MY_CUSTOM_WALLET': async (connector) => {
      // Your custom wallet connection logic
    }
  }
})
```

## Building

```bash
npm run build
# or
yarn build
```

This will create a `dist` folder with the compiled JavaScript and TypeScript declaration files.

## Development

```bash
npm run dev
# or
yarn dev
```

This will start the TypeScript compiler in watch mode.

## Testing

```bash
npm test
# or
yarn test
```

## License

MIT

## Support

For issues and questions, please refer to the package documentation or create an issue in the repository.
