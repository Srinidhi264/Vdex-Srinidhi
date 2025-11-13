import React from 'react'

export interface ButtonProps {
  children?: React.ReactNode
  size?: 'small' | 'medium' | 'large' | 'xsmall'
  variant?: 'default' | 'branded'
  emphasis?: 'primary' | 'secondary' | 'text-only'
  fill?: boolean
  loading?: boolean
  isDisabled?: boolean
  onPress?: () => void
  onDisabledPress?: () => void
  onClick?: () => void
  ref?: React.Ref<HTMLButtonElement>
  tabIndex?: number
  dataTestId?: string
  [key: string]: any
}

export function Button({
  children,
  size = 'medium',
  variant = 'default',
  emphasis = 'primary',
  fill = false,
  loading = false,
  isDisabled = false,
  onPress,
  onDisabledPress,
  onClick,
  ref,
  tabIndex,
  dataTestId,
  ...props
}: ButtonProps) {
  const handleClick = () => {
    if (isDisabled) {
      onDisabledPress?.()
    } else {
      onPress?.() || onClick?.()
    }
  }

  const getSizeStyles = () => {
    switch (size) {
      case 'xsmall':
        return { padding: '4px 8px', fontSize: '12px' }
      case 'small':
        return { padding: '8px 16px', fontSize: '14px' }
      case 'large':
        return { padding: '16px 32px', fontSize: '18px' }
      default:
        return { padding: '12px 24px', fontSize: '16px' }
    }
  }

  const getVariantStyles = () => {
    switch (variant) {
      case 'branded':
        return { backgroundColor: '#ff007a', color: 'white' }
      default:
        return { backgroundColor: '#f5f5f5', color: '#333' }
    }
  }

  const getEmphasisStyles = () => {
    switch (emphasis) {
      case 'primary':
        return { fontWeight: 600 }
      case 'secondary':
        return { fontWeight: 400 }
      case 'text-only':
        return { backgroundColor: 'transparent', fontWeight: 400 }
      default:
        return {}
    }
  }

  const sizeStyles = getSizeStyles()
  const variantStyles = getVariantStyles()
  const emphasisStyles = getEmphasisStyles()

  const style: React.CSSProperties = {
    ...sizeStyles,
    ...variantStyles,
    ...emphasisStyles,
    border: 'none',
    borderRadius: '8px',
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    opacity: isDisabled ? 0.5 : 1,
    width: fill ? '100%' : 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
    ...props,
  }

  return (
    <button
      ref={ref}
      style={style}
      onClick={handleClick}
      disabled={isDisabled}
      tabIndex={tabIndex}
      data-testid={dataTestId}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </button>
  )
}
