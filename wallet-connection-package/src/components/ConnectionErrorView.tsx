import { useCallback } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Button, Flex } from '../ui'
import { AlertTriangle } from '../ui/icons/AlertTriangle'
import { useConnectionState } from '../hooks/useConnectionState'

export default function ConnectionErrorView() {
  const { t } = useTranslation()
  const connectionState = useConnectionState()

  const retry = useCallback(() => {
    // Reset connection state
    console.log('Retrying connection...')
  }, [])

  if (!connectionState.error) {
    return null
  }

  return (
    <Flex
      row={false}
      alignItems="center"
      justifyContent="center"
      width="100%"
      p="$spacing24"
    >
      <AlertTriangle size={48} color="$statusCritical" />
      <h3>Connection Error</h3>
      <p>Failed to connect to wallet. Please try again.</p>
      <Button emphasis="primary" variant="branded" size="large" onPress={retry}>
        <Trans i18nKey="common.tryAgain.error" />
      </Button>
      <Button
        emphasis="text-only"
        variant="branded"
        width="fit-content"
        p="$none"
        mt="$spacing20"
        onPress={retry}
      >
        <Trans i18nKey="common.close" />
      </Button>
    </Flex>
  )
}
