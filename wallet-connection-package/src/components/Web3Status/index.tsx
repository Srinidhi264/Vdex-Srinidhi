import { forwardRef, useCallback, useEffect, useRef } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Button, ButtonProps, Flex, Popover, Text } from '../ui'
import { Unitag } from '../ui/icons/Unitag'
import { useAccount } from '../hooks/useAccount'
import { useConnectionState } from '../hooks/useConnectionState'
import { WalletModal } from '../WalletModal'

const Web3StatusGeneric = forwardRef<HTMLDivElement, ButtonProps>(function Web3StatusGeneric(
  { children, ...props },
  ref,
) {
  return (
    <Flex row ref={ref}>
      <Button
        size="xsmall"
        emphasis="text-only"
        userSelect="none"
        backgroundColor="$transparent"
        hoverStyle={{ backgroundColor: '$surface5Hovered' }}
        shouldAnimateBetweenLoadingStates={true}
        {...props}
      >
        {children}
      </Button>
    </Flex>
  )
})

const ExistingUserCTAButton = forwardRef<HTMLDivElement, { onPress: () => void }>(function ExistingUserCTAButton(
  { onPress },
  ref,
) {
  const { t } = useTranslation()

  return (
    <Button
      fill={false}
      size="small"
      variant="branded"
      emphasis="primary"
      tabIndex={0}
      data-testid="navbar-connect-wallet"
      ref={ref}
      onPress={onPress}
    >
      Connect Wallet
    </Button>
  )
})

function Web3StatusInner() {
  const account = useAccount()
  const ref = useRef<HTMLDivElement>(null)
  const connectionState = useConnectionState()

  const handleWalletDropdownClick = useCallback(() => {
    console.log('Wallet dropdown clicked')
    // You can implement modal opening logic here
  }, [])

  if (connectionState.status === 'pending') {
    return (
      <Web3StatusGeneric
        loading
        isDisabled
        onDisabledPress={handleWalletDropdownClick}
        onPress={handleWalletDropdownClick}
        ref={ref}
      >
        <Text variant="body2">
          Connecting...
        </Text>
      </Web3StatusGeneric>
    )
  }

  if (account.address) {
    return (
      <Web3StatusGeneric
        data-testid="web3-status-connected"
        onPress={handleWalletDropdownClick}
        ref={ref}
      >
        <Text variant="body2">
          {account.address.slice(0, 6)}...{account.address.slice(-4)}
        </Text>
      </Web3StatusGeneric>
    )
  }

  return (
    <div onKeyDown={(e) => e.key === 'Enter' && handleWalletDropdownClick()}>
      <ExistingUserCTAButton ref={ref} onPress={handleWalletDropdownClick} />
    </div>
  )
}

export default function Web3Status() {
  return (
    <Popover
      placement="bottom"
      stayInFrame
      allowFlip
      open={false}
      offset={{ mainAxis: 8, crossAxis: -4 }}
    >
      <Popover.Trigger>
        <Web3StatusInner />
      </Popover.Trigger>
      <WalletModal />
    </Popover>
  )
}
