import React from 'react'

interface SeparatorProps {
  color?: string
  height?: string | number
  width?: string | number
  [key: string]: any
}

export function Separator({
  color = '#e0e0e0',
  height = '1px',
  width = '100%',
  ...props
}: SeparatorProps) {
  const style: React.CSSProperties = {
    backgroundColor: color,
    height,
    width,
    ...props,
  }

  return <div style={style} />
}
