import type { Vec } from '@core/lib/math'
import { C } from '@core/viz/Plane'

export const heatColor = (share: number) => `color-mix(in srgb, ${C.rose} ${Math.round(Math.min(1, Math.max(0, share)) * 100)}%, ${C.blue})`

export function Pointer({ points, color, width = 3, opacity = 1 }: { points: Vec[]; color: string; width?: number; opacity?: number }) {
  const [x2, y2] = points[points.length - 1]
  const [x1, y1] = points[points.length - 2]
  const length = Math.hypot(x2 - x1, y2 - y1)
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length]
  const head = 5 + width
  const [bx, by] = [x2 - ux * head, y2 - uy * head]
  const half = head * 0.55
  const line = [...points.slice(0, -1), [bx, by]].map(([x, y]) => `${x},${y}`).join(' ')
  return (
    <g opacity={opacity}>
      <polyline points={line} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" />
      <path d={`M${x2} ${y2}L${bx - uy * half} ${by + ux * half}L${bx + uy * half} ${by - ux * half}Z`} fill={color} />
    </g>
  )
}
