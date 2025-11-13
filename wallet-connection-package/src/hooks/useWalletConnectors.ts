import { useMemo } from 'react'
import { useConnectors } from 'wagmi'
import { WalletConnectorMeta } from '../types/WalletConnectorMeta'
import { CONNECTION_PROVIDER_IDS } from '../constants'

export function useWalletConnectors(): WalletConnectorMeta[] {
  const connectors = useConnectors()

  return useMemo(() => {
    return connectors.map(({ id, name, icon, type }) => {
      return {
        wagmi: { id, type },
        name,
        icon,
        isInjected: type === CONNECTION_PROVIDER_IDS.INJECTED_CONNECTOR_TYPE,
        analyticsWalletType: type,
      }
    })
  }, [connectors])
}
