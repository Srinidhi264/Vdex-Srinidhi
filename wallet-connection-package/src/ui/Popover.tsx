import React, { useState } from 'react'

interface PopoverProps {
  children: React.ReactNode
  placement?: 'top' | 'bottom' | 'left' | 'right'
  stayInFrame?: boolean
  allowFlip?: boolean
  open?: boolean
  offset?: { mainAxis: number; crossAxis: number }
}

interface PopoverTriggerProps {
  children: React.ReactNode
}

interface PopoverContentProps {
  children: React.ReactNode
}

export function Popover({ children, open = false }: PopoverProps) {
  const [isOpen, setIsOpen] = useState(open)

  const childrenArray = React.Children.toArray(children)
  const trigger = childrenArray.find(child => 
    React.isValidElement(child) && child.type === Popover.Trigger
  )
  const content = childrenArray.find(child => 
    React.isValidElement(child) && child.type === Popover.Content
  )

  return (
    <div style={{ position: 'relative' }}>
      {React.cloneElement(trigger as React.ReactElement, {
        onClick: () => setIsOpen(!isOpen)
      })}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          zIndex: 1000,
          backgroundColor: 'white',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          padding: '16px',
          minWidth: '200px'
        }}>
          {content}
        </div>
      )}
    </div>
  )
}

Popover.Trigger = function PopoverTrigger({ children }: PopoverTriggerProps) {
  return <>{children}</>
}

Popover.Content = function PopoverContent({ children }: PopoverContentProps) {
  return <>{children}</>
}
