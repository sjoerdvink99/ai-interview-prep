import { C } from '@core/viz/Plane'

interface RackProps {
  x: number
  y: number
  width: number
  height: number
  units?: number
  on: boolean
}

export function Rack({ x, y, width, height, units = 6, on }: RackProps) {
  const slot = (height - 8) / units
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={4} fill="var(--surface-2)" stroke={on ? C.violet : C.muted} strokeWidth={2} />
      {Array.from({ length: units }, (_, i) => (
        <rect
          key={i}
          x={x + 5}
          y={y + 5 + i * slot}
          width={width - 10}
          height={slot - 3}
          rx={1.5}
          fill={on ? C.violet : C.faint}
          opacity={on ? 0.45 : 0.6}
        />
      ))}
    </g>
  )
}
