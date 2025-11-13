import React from 'react'

interface ScanQrProps {
  size?: string | number
  minWidth?: string | number
  color?: string
  backgroundColor?: string
  borderRadius?: string | number
  p?: string | number
}

export function ScanQr({ 
  size = 24, 
  minWidth = 24, 
  color = 'currentColor', 
  backgroundColor = 'transparent',
  borderRadius = 0,
  p = 0
}: ScanQrProps) {
  return (
    <div style={{
      width: size,
      minWidth: minWidth,
      height: size,
      backgroundColor,
      borderRadius: typeof borderRadius === 'number' ? `${borderRadius}px` : borderRadius,
      padding: typeof p === 'number' ? `${p}px` : p,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9h6v11H3z" />
        <path d="M15 3h6v17h-6z" />
        <path d="M9 3h6v6H9z" />
        <path d="M9 15h6v6H9z" />
      </svg>
    </div>
  )
}
