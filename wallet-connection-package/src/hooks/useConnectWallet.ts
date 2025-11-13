import { noop } from '@tanstack/react-query'
import { useConnectCustomWalletsMap } from '../services/useConnectCustomWalletsMap'
import { useConnectSolanaWallet } from '../services/useConnectSolanaWallet'
import { wrapConnectWalletServiceWithStateTracking } from '../services/useConnectionState'
import { connectWagmiWallet } from '../services/connectWagmiWallet'
import {
  ConnectWalletService,
  createConnectWalletService,
} from '../services/ConnectWalletService'
import { WalletConnectorMeta } from '../types/WalletConnectorMeta'
import { useMemo } from 'react'
import { CONNECTION_PROVIDER_IDS } from '../constants'
import { useEvent } from '../utils/useEvent'

function useConnectWalletService(): ConnectWalletService {
  const connectSolanaWallet = useConnectSolanaWallet()
  const connectCustomWalletsMap = useConnectCustomWalletsMap()

  return useMemo(
    () =>
      createConnectWalletService({
        connectSolanaWallet,
        connectWagmiWallet,
        connectCustomWalletsMap,
      }),
    [connectSolanaWallet, connectCustomWalletsMap],
  )
}

function createWrapConnectWalletServiceWithUIUpdates(accountDrawer: any) {
  /** Wraps a connect wallet service with functionality to update the account drawer upon connection. */
  return function wrapConnectWalletServiceWithUIUpdates(service: ConnectWalletService) {
    return {
      connect: async (params: { walletConnector: WalletConnectorMeta }) => {
        await service.connect(params)

        // Open the drawer if the user is connecting an embedded wallet, otherwise close
        if (params.walletConnector.customConnectorId === CONNECTION_PROVIDER_IDS.EMBEDDED_WALLET_CONNECTOR_ID) {
          accountDrawer.open()
        } else {
          accountDrawer.close()
        }

        return
      },
    }
  }
}

/** Wraps a connect wallet service with functionality to log connection events. */
function wrapConnectWalletServiceWithLogging(service: ConnectWalletService): ConnectWalletService {
  return {
    connect: async (params: { walletConnector: WalletConnectorMeta }) => {
      console.debug(`Connection activating: ${params.walletConnector.name}`)
      try {
        await service.connect(params)
        console.debug(`Connection activated: ${params.walletConnector.name}`)
      } catch (error) {
        console.warn(`Connection failed: ${params.walletConnector.name}`)
        throw error
      }
    },
  }
}

/**
 * Hook that returns a connect function for wallet connectors.
 * @returns A function that connects to a wallet using WalletConnectorMeta
 */
export function useConnectWallet(): (walletConnector: WalletConnectorMeta) => Promise<void> {
  const baseService = useConnectWalletService()
  const accountDrawer = { open: () => {}, close: () => {} } // Default implementation

  const wrappedService = useMemo(() => {
    const wrapConnectWalletServiceWithUIUpdates = createWrapConnectWalletServiceWithUIUpdates(accountDrawer)

    return wrapConnectWalletServiceWithStateTracking(
      wrapConnectWalletServiceWithUIUpdates(
        wrapConnectWalletServiceWithLogging(baseService)
      )
    )
  }, [baseService, accountDrawer])

  return useEvent(async (walletConnector: WalletConnectorMeta) =>
    wrappedService.connect({ walletConnector }).catch(noop),
  )
}
