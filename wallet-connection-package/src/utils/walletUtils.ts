import { WalletConnectorMeta } from '../types/WalletConnectorMeta'

export function isEqualWalletConnectorMetaId(
  a: WalletConnectorMeta,
  b: string
): boolean {
  if (a.customConnectorId === b) return true
  if (a.wagmi?.id === b) return true
  if (a.solana?.walletName === b) return true
  return false
}

export function getConnectorWithId(
  connectors: WalletConnectorMeta[],
  id: string
): WalletConnectorMeta | undefined {
  return connectors.find((c) => isEqualWalletConnectorMetaId(c, id))
}

export function getConnectorWithIdWithThrow(
  connectors: WalletConnectorMeta[],
  id: string
): WalletConnectorMeta {
  const connector = getConnectorWithId(connectors, id)
  if (!connector) {
    throw new Error(`Connector with id ${id} not found`)
  }
  return connector
}
