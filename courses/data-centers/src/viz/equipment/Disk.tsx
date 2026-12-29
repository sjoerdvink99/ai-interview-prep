import { C } from '@core/viz/Plane'

interface DiskProps {
  x: number
  y: number
  width?: number
  height?: number
  color: string
  dead?: boolean
}

export function Disk({ x, y, width = 44, height = 34, color, dead = false }: DiskProps) {
  const rx = width / 2
  const ry = height / 6
  const stroke = dead ? C.rose : color
  return (
    <g opacity={dead ? 0.75 : 1}>
      <path
        d={`M${x - rx} ${y + ry}V${y + height - ry}A${rx} ${ry} 0 0 0 ${x + rx} ${y + height - ry}V${y + ry}`}
        fill={dead ? 'var(--surface-2)' : color}
        fillOpacity={dead ? 1 : 0.3}
        stroke={stroke}
        strokeWidth={1.5}
        strokeDasharray={dead ? '3 3' : undefined}
      />
      <ellipse
        cx={x}
        cy={y + ry}
        rx={rx}
        ry={ry}
        fill={dead ? 'var(--surface-2)' : color}
        fillOpacity={dead ? 1 : 0.55}
        stroke={stroke}
        strokeWidth={1.5}
      />
      {dead && (
        <path d={`M${x - 8} ${y + height / 2 - 5}l16 16m0 -16l-16 16`} stroke={C.rose} strokeWidth={3} strokeLinecap="round" fill="none" />
      )}
    </g>
  )
}
