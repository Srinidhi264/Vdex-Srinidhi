import React from 'react'

interface WalletFilledProps {
  size?: string | number
  color?: string
}

export function WalletFilled({ size = 24, color = 'currentColor' }: WalletFilledProps) {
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
      <path d="M21 12V7H5a2 2 0 00-2 2v10a2 2 0 002 2h16v-5" />
      <path d="M16 12a2 2 0 100-4 2 2 0 000 4z" />
    </svg>
  )
}
