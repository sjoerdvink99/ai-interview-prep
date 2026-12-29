import type { ReactNode } from 'react'
import { C } from '@core/viz/Plane'

interface RackProps {
  x: number
  y: number
  width?: number
  height?: number
  on?: boolean
}

export function Rack({ x, y, width = 22, height = 44, on = true }: RackProps) {
  const units = Math.floor((height - 4) / 8)
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={2} fill="var(--surface-2)" stroke={on ? C.violet : C.faint} strokeWidth={1.5} />
      {Array.from({ length: units }, (_, i) => (
        <rect
          key={i}
          x={x + 3}
          y={y + 4 + i * 8}
          width={width - 6}
          height={5}
          rx={1}
          fill={on ? C.violet : C.faint}
          opacity={on ? 0.55 : 0.6}
        />
      ))}
    </g>
  )
}

export function Flame({ x, y, size = 20 }: { x: number; y: number; size?: number }) {
  const k = size / 20
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 0C-9 0-10-8-6-13C-5-10-3-10-3-12C-4-17 0-20 2-23C2-18 9-14 8-7C8-2 4 0 0 0Z" fill={C.rose} />
      <path d="M0 0C-4 0-5-4-2-8C0-6 4-6 4-3C4-1 2 0 0 0Z" fill={C.amber} />
    </g>
  )
}

export function Cross({ x, y, size = 8 }: { x: number; y: number; size?: number }) {
  return (
    <path
      d={`M${x - size} ${y - size}L${x + size} ${y + size}M${x + size} ${y - size}L${x - size} ${y + size}`}
      stroke={C.rose}
      strokeWidth={3}
      strokeLinecap="round"
    />
  )
}

export function Person({ x, y, color = C.ink }: { x: number; y: number; color?: string }) {
  return (
    <g fill={color}>
      <circle cx={x} cy={y - 25} r={5} />
      <path d={`M${x - 6} ${y}V${y - 13}Q${x - 6} ${y - 19} ${x} ${y - 19}Q${x + 6} ${y - 19} ${x + 6} ${y - 13}V${y}Z`} />
    </g>
  )
}

export function Label({
  x,
  y,
  color,
  anchor = 'middle',
  children,
}: {
  x: number
  y: number
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  children: ReactNode
}) {
  return (
    <text className="viz-text" x={x} y={y} textAnchor={anchor} style={color ? { fill: color } : undefined}>
      {children}
    </text>
  )
}

export function Chips<T extends string>({
  options,
  isOn,
  onToggle,
}: {
  options: readonly T[]
  isOn: (option: T) => boolean
  onToggle: (option: T) => void
}) {
  return (
    <div className="chip-row">
      {options.map((option) => (
        <button key={option} className="chip" aria-pressed={isOn(option)} onClick={() => onToggle(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}
