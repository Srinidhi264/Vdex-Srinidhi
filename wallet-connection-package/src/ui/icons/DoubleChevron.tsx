import React from 'react'

interface DoubleChevronProps {
  size?: string | number
  color?: string
}

export function DoubleChevron({ size = 24, color = 'currentColor' }: DoubleChevronProps) {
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
      <polyline points="6,9 12,15 18,9" />
      <polyline points="6,15 12,21 18,15" />
    </svg>
  )
}
