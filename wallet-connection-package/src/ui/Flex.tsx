import React from 'react'

interface FlexProps {
  children?: React.ReactNode
  row?: boolean
  alignItems?: string
  justifyContent?: string
  gap?: string | number
  width?: string | number
  height?: string | number
  flex?: string | number
  backgroundColor?: string
  pt?: string | number
  px?: string | number
  pb?: string | number
  py?: string | number
  px?: string | number
  mx?: string | number
  my?: string | number
  mt?: string | number
  mb?: string | number
  borderRadius?: string
  overflow?: string
  maxHeight?: string | number
  opacity?: string | number
  transition?: string
  position?: string
  cursor?: string
  hoverStyle?: any
  onPress?: () => void
  dataTestId?: string
  [key: string]: any
}

export function Flex({
  children,
  row = false,
  alignItems = 'stretch',
  justifyContent = 'flex-start',
  gap = 0,
  width,
  height,
  flex,
  backgroundColor,
  pt,
  px,
  pb,
  py,
  mx,
  my,
  mt,
  mb,
  borderRadius,
  overflow,
  maxHeight,
  opacity,
  transition,
  position,
  cursor,
  hoverStyle,
  onPress,
  dataTestId,
  ...props
}: FlexProps) {
  const style: React.CSSProperties = {
    display: 'flex',
    flexDirection: row ? 'row' : 'column',
    alignItems,
    justifyContent,
    gap: typeof gap === 'number' ? `${gap}px` : gap,
    width,
    height,
    flex,
    backgroundColor,
    paddingTop: pt,
    paddingX: px,
    paddingBottom: pb,
    paddingY: py,
    marginX: mx,
    marginY: my,
    marginTop: mt,
    marginBottom: mb,
    borderRadius,
    overflow,
    maxHeight,
    opacity,
    transition,
    position,
    cursor,
    ...props,
  }

  if (onPress) {
    return (
      <div
        style={style}
        onClick={onPress}
        data-testid={dataTestId}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onPress()}
      >
        {children}
      </div>
    )
  }

  return (
    <div style={style} data-testid={dataTestId}>
      {children}
    </div>
  )
}
