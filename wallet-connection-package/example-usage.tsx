import React from 'react'
import { WagmiProvider, createConfig, http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { 
  WalletConnection, 
  WalletModal, 
  useConnectWallet, 
  useWalletConnectors,
  useConnectionState,
  useAccount,
  WALLET_ICONS,
  getWalletIcon
} from './src'

// Example 1: Basic Setup with Wagmi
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

// Example 2: Using the main WalletConnection component
function Header() {
  return (
    <header style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h1>My DEX Application</h1>
      <WalletConnection />
    </header>
  )
}

// Example 3: Using individual hooks
function CustomWalletButton() {
  const connectWallet = useConnectWallet()
  const connectors = useWalletConnectors()
  const connectionState = useConnectionState()
  const account = useAccount()

  const handleConnect = () => {
    if (connectors.length > 0) {
      connectWallet(connectors[0])
    }
  }

  if (connectionState.status === 'pending') {
    return <div>Connecting...</div>
  }

  if (account.isConnected) {
    return (
      <div>
        Connected: {account.address?.slice(0, 6)}...{account.address?.slice(-4)}
      </div>
    )
  }

  return (
    <button onClick={handleConnect}>
      Connect Wallet
    </button>
  )
}

// Example 4: Custom wallet modal
function CustomWalletModal() {
  return (
    <div style={{ 
      position: 'fixed', 
      top: '50%', 
      left: '50%', 
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
    }}>
      <WalletModal />
    </div>
  )
}

// Example 5: Using wallet icons
function WalletIconExample() {
  const metamaskIcon = getWalletIcon('injected')
  const walletConnectIcon = getWalletIcon('walletConnect')
  
  return (
    <div>
      <h3>Wallet Icons</h3>
      <div style={{ display: 'flex', gap: '10px' }}>
        {Object.values(WALLET_ICONS).map((wallet) => (
          <div key={wallet.type} style={{ textAlign: 'center' }}>
            <img 
              src={wallet.icon} 
              alt={wallet.name} 
              style={{ width: '32px', height: '32px' }}
            />
            <div>{wallet.name}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Example 6: Complete app structure
function YourApp() {
  return (
    <div>
      <Header />
      <main style={{ padding: '20px' }}>
        <h2>Welcome to My DEX</h2>
        <CustomWalletButton />
        <WalletIconExample />
      </main>
    </div>
  )
}

export default App
