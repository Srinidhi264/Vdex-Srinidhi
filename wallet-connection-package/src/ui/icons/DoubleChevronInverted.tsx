import React from 'react'

interface DoubleChevronInvertedProps {
  size?: string | number
  color?: string
}

export function DoubleChevronInverted({ size = 24, color = 'currentColor' }: DoubleChevronInvertedProps) {
  return (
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
      <polyline points="18,15 12,9 6,15" />
      <polyline points="18,9 12,3 6,9" />
    </svg>
  )
}
