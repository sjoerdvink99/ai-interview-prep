import type { ReactNode } from 'react'
import { C } from './Plane'

interface TextProps {
  x: number
  y: number
  children: ReactNode
  anchor?: 'start' | 'middle' | 'end'
  color?: string
  bold?: boolean
}

export function Text({ x, y, children, anchor = 'middle', color = C.muted, bold }: TextProps) {
  return (
    <text className="viz-text" x={x} y={y} textAnchor={anchor} fill={color} fontWeight={bold ? 650 : undefined}>
      {children}
    </text>
  )
}

export function Agent({
  x,
  y,
  color = C.aqua,
  size = 14,
  faded,
}: {
  x: number
  y: number
  color?: string
  size?: number
  faded?: boolean
}) {
  const eye = size * 0.36
  return (
    <g opacity={faded ? 0.3 : 1}>
      <line x1={x} x2={x} y1={y - size} y2={y - size * 1.45} stroke={color} strokeWidth={2} />
      <circle cx={x} cy={y - size * 1.5} r={size * 0.18} fill={color} />
      <rect x={x - size} y={y - size} width={2 * size} height={2 * size} rx={size * 0.5} fill={color} />
      <circle cx={x - eye} cy={y - size * 0.1} r={size * 0.17} fill="var(--surface)" />
      <circle cx={x + eye} cy={y - size * 0.1} r={size * 0.17} fill="var(--surface)" />
    </g>
  )
}

interface LinkProps {
  from: readonly [number, number]
  to: readonly [number, number]
  color?: string
  dashed?: boolean
  width?: number
}

export function Link({ from, to, color = C.muted, dashed, width = 2 }: LinkProps) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const length = Math.hypot(dx, dy) || 1
  const [ux, uy] = [dx / length, dy / length]
  const base = [to[0] - ux * 8, to[1] - uy * 8]
  return (
    <g>
      <line
        x1={from[0]}
        y1={from[1]}
        x2={base[0]}
        y2={base[1]}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? '4 4' : undefined}
      />
      <path
        d={`M${to[0]} ${to[1]}L${base[0] - uy * 4.5} ${base[1] + ux * 4.5}L${base[0] + uy * 4.5} ${base[1] - ux * 4.5}Z`}
        fill={color}
      />
    </g>
  )
}
