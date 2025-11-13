import React from 'react'

interface TextProps {
  children?: React.ReactNode
  variant?: 'body1' | 'body2' | 'body3' | 'body4' | 'subheading1' | 'subheading2' | 'caption'
  color?: string
  fontSize?: string | number
  fontWeight?: string | number
  textAlign?: 'left' | 'center' | 'right'
  lineHeight?: string | number
  whiteSpace?: string
  py?: string | number
  marginRight?: string | number
  marginBottom?: string | number
  [key: string]: any
}

export function Text({
  children,
  variant = 'body1',
  color,
  fontSize,
  fontWeight,
  textAlign,
  lineHeight,
  whiteSpace,
  py,
  marginRight,
  marginBottom,
  ...props
}: TextProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'body1':
        return { fontSize: '16px', fontWeight: 400 }
      case 'body2':
        return { fontSize: '14px', fontWeight: 400 }
      case 'body3':
        return { fontSize: '12px', fontWeight: 400 }
      case 'body4':
        return { fontSize: '10px', fontWeight: 400 }
      case 'subheading1':
        return { fontSize: '20px', fontWeight: 600 }
      case 'subheading2':
        return { fontSize: '18px', fontWeight: 600 }
      case 'caption':
        return { fontSize: '12px', fontWeight: 500 }
      default:
        return { fontSize: '14px', fontWeight: 400 }
    }
  }

  const variantStyles = getVariantStyles()
  const style: React.CSSProperties = {
    ...variantStyles,
    color,
    fontSize: fontSize || variantStyles.fontSize,
    fontWeight: fontWeight || variantStyles.fontWeight,
    textAlign,
    lineHeight,
    whiteSpace,
    paddingY: py,
    marginRight,
    marginBottom,
    ...props,
  }

  return <div style={style}>{children}</div>
}
