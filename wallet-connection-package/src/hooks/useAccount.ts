import { useAccount as useWagmiAccount } from 'wagmi'

export function useAccount() {
  const wagmiAccount = useWagmiAccount()
  
  return {
    address: wagmiAccount.address,
    isConnected: wagmiAccount.isConnected,
    isConnecting: wagmiAccount.isConnecting,
    isReconnecting: wagmiAccount.isReconnecting,
    isDisconnected: wagmiAccount.isDisconnected,
  }
}
