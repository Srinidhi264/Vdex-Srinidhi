import { connect } from 'wagmi'
import { WagmiConnectorDetails } from '../types/WalletConnectorMeta'

export async function connectWagmiWallet({ wagmi }: { wagmi: WagmiConnectorDetails }): Promise<void> {
  try {
    await connect({ connector: { id: wagmi.id } as any })
  } catch (error) {
    console.error('Failed to connect wagmi wallet:', error)
    throw error
  }
}
