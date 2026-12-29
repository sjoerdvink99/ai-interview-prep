import { C } from '@core/viz/Plane'

interface RackProps {
  x: number
  y: number
  width: number
  height: number
  slots?: number
  color?: string | ((slot: number) => string)
}

export function Rack({ x, y, width, height, slots = 6, color = C.violet }: RackProps) {
  const gap = 3
  const slot = (height - gap * (slots + 1)) / slots
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={3} fill="var(--surface-2)" stroke={C.muted} />
      {Array.from({ length: slots }, (_, i) => (
        <rect
          key={i}
          x={x + gap}
          y={y + gap + i * (slot + gap)}
          width={width - 2 * gap}
          height={slot}
          rx={1.5}
          fill={typeof color === 'function' ? color(i) : color}
          opacity={0.6}
        />
      ))}
    </g>
  )
}
