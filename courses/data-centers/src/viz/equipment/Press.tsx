import type { ReactNode } from 'react'

interface PressProps {
  label: string
  pressed: boolean
  onPress: () => void
  children: ReactNode
}

export function Press({ label, pressed, onPress, children }: PressProps) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={pressed}
      style={{ cursor: 'pointer' }}
      onClick={onPress}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        onPress()
      }}
    >
      {children}
    </g>
  )
}
