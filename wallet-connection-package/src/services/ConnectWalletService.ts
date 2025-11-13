import { WalletConnectorMeta } from '../types/WalletConnectorMeta'

export interface ConnectWalletService {
  connect: (params: { walletConnector: WalletConnectorMeta }) => Promise<void>
}

interface CreateConnectWalletServiceContext {
  connectSolanaWallet: (connector: any) => Promise<void>
  connectWagmiWallet: (connector: any) => Promise<void>
  connectCustomWalletsMap: Record<string, (connector: any) => Promise<void>>
}

export function createConnectWalletService(ctx: CreateConnectWalletServiceContext): ConnectWalletService {
  const { connectSolanaWallet, connectWagmiWallet, connectCustomWalletsMap } = ctx

  return {
    connect: async (params: { walletConnector: WalletConnectorMeta }) => {
      const { customConnectorId, wagmi, solana } = params.walletConnector
      if (customConnectorId) {
        const connectCustomWallet = connectCustomWalletsMap[customConnectorId]
        if (connectCustomWallet) {
          await connectCustomWallet({ ...params.walletConnector, customConnectorId })
        }
      }

      if (wagmi?.id) {
        await connectWagmiWallet({ ...params.walletConnector, wagmi })
      }

      if (solana?.walletName) {
        await connectSolanaWallet({ ...params.walletConnector, solana })
      }
    },
  }
}
