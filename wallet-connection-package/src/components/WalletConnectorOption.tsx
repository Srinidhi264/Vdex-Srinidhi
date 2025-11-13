import { useTranslation } from 'react-i18next'
import { Flex, Image, Text } from '../ui'
import { Passkey } from '../ui/icons/Passkey'
import { ScanQr } from '../ui/icons/ScanQr'
import { WalletFilled } from '../ui/icons/WalletFilled'
import { CONNECTION_PROVIDER_IDS } from '../constants'
import { useConnectionState } from '../hooks/useConnectionState'
import { useConnectWallet } from '../hooks/useConnectWallet'
import { WalletConnectorMeta } from '../types/WalletConnectorMeta'
import { isEqualWalletConnectorMetaId } from '../utils/walletUtils'
import { useEvent } from '../utils/useEvent'

function RecentBadge() {
  return (
    <Flex
      backgroundColor="$accent2"
      borderRadius={4}
      p={1}
      px={4}
    >
      <Text variant="caption" color="$accent1">
        Recent
      </Text>
    </Flex>
  )
}

function EmbeddedWalletIcon() {
  return (
    <Flex p="$spacing6" backgroundColor="$accent2" borderRadius="$rounded8">
      <Passkey color="$accent1" size={20} />
    </Flex>
  )
}

function UniswapMobileIcon({ iconSize }: { iconSize: number }) {
  return (
    <ScanQr 
      size={iconSize} 
      minWidth={iconSize} 
      color="$accent1" 
      backgroundColor="$accent2" 
      borderRadius={8} 
      p={7} 
    />
  )
}

function BinanceWalletIcon({ iconSize }: { iconSize: number }) {
  return (
    <Image 
      height={iconSize} 
      source="/assets/binance-wallet-icon.png" 
      width={iconSize} 
      borderRadius="$rounded8" 
    />
  )
}

function OtherWalletsIcon() {
  return (
    <Flex p="$spacing6" backgroundColor="$accent2" borderRadius="$rounded8">
      <WalletFilled size={20} color="$accent1" />
    </Flex>
  )
}

function getIcon({
  walletConnectorMeta,
  themeColors,
}: {
  walletConnectorMeta: WalletConnectorMeta
  themeColors: any
}) {
  const iconSize = 40

  if (walletConnectorMeta.customConnectorId === CONNECTION_PROVIDER_IDS.EMBEDDED_WALLET_CONNECTOR_ID) {
    return <EmbeddedWalletIcon />
  } else if (walletConnectorMeta.customConnectorId === CONNECTION_PROVIDER_IDS.UNISWAP_WALLET_CONNECT_CONNECTOR_ID) {
    return <UniswapMobileIcon iconSize={iconSize} />
  } else if (walletConnectorMeta.wagmi?.id === CONNECTION_PROVIDER_IDS.BINANCE_WALLET_CONNECTOR_ID) {
    return <BinanceWalletIcon iconSize={iconSize} />
  } else {
    return (
      <img
        src={walletConnectorMeta.icon}
        alt={walletConnectorMeta.name}
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: 8,
          border: `1px solid ${themeColors?.surface3?.val || '#ccc'}`,
        }}
      />
    )
  }
}

function getConnectorText({
  walletConnectorMeta,
  t,
}: {
  walletConnectorMeta: WalletConnectorMeta
  t: ReturnType<typeof useTranslation>['t']
}) {
  if (walletConnectorMeta.customConnectorId === CONNECTION_PROVIDER_IDS.UNISWAP_WALLET_CONNECT_CONNECTOR_ID) {
    return 'Uniswap Mobile'
  } else if (walletConnectorMeta.customConnectorId === CONNECTION_PROVIDER_IDS.EMBEDDED_WALLET_CONNECTOR_ID) {
    return 'Passkey'
  } else {
    return walletConnectorMeta.name
  }
}

function RightSideDetail({
  isPendingConnection,
  isRecent,
  detected,
}: {
  isPendingConnection: boolean
  isRecent: boolean
  detected?: boolean
}) {
  if (isPendingConnection) {
    return <div>Loading...</div>
  } else if (isRecent) {
    return <RecentBadge />
  } else if (detected) {
    return <div>Detected</div>
  }
  return null
}

export function WalletConnectorOption({ walletConnectorMeta }: { walletConnectorMeta: WalletConnectorMeta }) {
  const { t } = useTranslation()

  const connectionState = useConnectionState()
  const isPendingConnection =
    connectionState.status === 'pending' && connectionState.meta.name === walletConnectorMeta.name

  const isRecent = false // You can implement recent connector logic here
  const themeColors = { surface3: { val: '#ccc' } }
  const icon = getIcon({ walletConnectorMeta, themeColors })
  const text = getConnectorText({ walletConnectorMeta, t })
  const isDetected = walletConnectorMeta.isInjected
  const isDisabled = isPendingConnection

  const connectWallet = useConnectWallet()
  const handleConnect = useEvent(() => connectWallet(walletConnectorMeta))

  return (
    <WalletConnectorOptionBase
      icon={icon}
      text={text}
      rightSideDetail={
        <RightSideDetail isPendingConnection={isPendingConnection} isRecent={isRecent} detected={isDetected} />
      }
      onPress={handleConnect}
      isPendingConnection={isPendingConnection}
      isDisabled={isDisabled}
    />
  )
}

export function OtherWalletsOption({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation()

  return (
    <WalletConnectorOptionBase
      icon={<OtherWalletsIcon />}
      text="Other Wallets"
      rightSideDetail={<div>→</div>}
      onPress={onPress}
      isPendingConnection={false}
      isDisabled={false}
    />
  )
}

function WalletConnectorOptionBase({
  icon,
  text,
  rightSideDetail,
  onPress,
  isPendingConnection,
  isDisabled,
}: {
  icon: JSX.Element
  text: string | undefined
  rightSideDetail: JSX.Element | null
  onPress: () => void
  isPendingConnection: boolean
  isDisabled: boolean
}) {
  return (
    <Flex
      backgroundColor="$surface2"
      row
      alignItems="center"
      width="100%"
      justifyContent="space-between"
      position="relative"
      px="$spacing12"
      py="$spacing18"
      cursor={isDisabled ? 'auto' : 'pointer'}
      hoverStyle={{ backgroundColor: isDisabled ? '$surface2' : '$surface1Hovered' }}
      opacity={isDisabled && !isPendingConnection ? 0.5 : 1}
      onPress={onPress}
    >
      <Flex row alignItems="center" gap="$gap12">
        {icon}
        <Text variant="body2" py="$spacing8">
          {text}
        </Text>
      </Flex>
      {rightSideDetail}
    </Flex>
  )
}
