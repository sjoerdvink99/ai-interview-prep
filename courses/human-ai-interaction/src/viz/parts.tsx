import { C } from '@core/viz/Plane'

export const percent = (share: number) => `${Math.round(share * 100)}%`

export function Person({
  x,
  y,
  color = C.violet,
  size = 14,
  faded,
}: {
  x: number
  y: number
  color?: string
  size?: number
  faded?: boolean
}) {
  return (
    <g opacity={faded ? 0.3 : 1} fill={color}>
      <circle cx={x} cy={y - size * 0.75} r={size * 0.55} />
      <path d={`M${x - size} ${y + size}a${size} ${size} 0 0 1 ${2 * size} 0Z`} />
    </g>
  )
}
