import { useReducer } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Flex, Separator, Text } from '../ui'
import { DoubleChevron } from '../ui/icons/DoubleChevron'
import { DoubleChevronInverted } from '../ui/icons/DoubleChevronInverted'
import { CONNECTION_PROVIDER_IDS } from '../constants'
import { useWalletConnectors } from '../hooks/useWalletConnectors'
import { WalletConnectorOption, OtherWalletsOption } from './WalletConnectorOption'
import { ConnectionErrorView } from './ConnectionErrorView'

export default function WalletModal() {
  const { t } = useTranslation()
  const [expandMoreWallets, toggleExpandMoreWallets] = useReducer((s) => !s, true)

  const connectors = useWalletConnectors()

  return (
    <Flex
      backgroundColor="$surface1"
      pt="$spacing16"
      px={12}
      pb="$spacing20"
      flex={1}
      gap="$gap16"
      data-testid="wallet-modal"
    >
      <ConnectionErrorView />
      <Flex row justifyContent="center" width="100%">
        <Text variant="subheading2">
          {t('common.connectAWallet.button')}
        </Text>
      </Flex>
      <Flex gap={16}>
        {connectors.map((c, index) => (
          <WalletConnectorOption key={c.name} walletConnectorMeta={c} />
        ))}
      </Flex>
      <Flex
        row
        alignItems="center"
        py={8}
        userSelect="none"
        onPress={toggleExpandMoreWallets}
        cursor="pointer"
      >
        <Separator />
        <Flex row alignItems="center" mx={18}>
          <Text variant="body3" color="$neutral2" whiteSpace="nowrap">
            <Trans i18nKey="wallet.other" />
          </Text>
          {expandMoreWallets ? (
            <DoubleChevron size={20} color="$neutral3" />
          ) : (
            <DoubleChevronInverted size={20} color="$neutral3" />
          )}
        </Flex>
        <Separator />
      </Flex>
      <Flex gap="$gap12">
        <Flex row alignItems="flex-start">
          <Flex
            borderRadius="$rounded16"
            overflow="hidden"
            width="100%"
            maxHeight={expandMoreWallets ? '100vh' : 0}
            opacity={expandMoreWallets ? 1 : 0}
            transition="0.2s ease-in-out"
            data-testid="option-grid"
          >
            {connectors.map((c, index) => (
              <div key={c.name}>
                <WalletConnectorOption walletConnectorMeta={c} />
                {index < connectors.length - 1 && <Separator />}
              </div>
            ))}
            <OtherWalletsOption onPress={() => {}} />
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  )
}
