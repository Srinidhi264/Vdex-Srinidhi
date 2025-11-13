import React from 'react'

interface ImageProps {
  source: string
  width?: string | number
  height?: string | number
  borderRadius?: string
  alt?: string
  [key: string]: any
}

export function Image({
  source,
  width,
  height,
  borderRadius,
  alt,
  ...props
}: ImageProps) {
  const style: React.CSSProperties = {
    width,
    height,
    borderRadius,
    objectFit: 'cover',
    ...props,
  }

  return (
    <img
      src={source}
      alt={alt || 'Image'}
      style={style}
      {...props}
    />
  )
}
