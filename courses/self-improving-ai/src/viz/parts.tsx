import { C, Label, Path, Plane, Segment } from '@core/viz/Plane'
import type { Vec } from '@core/lib/math'

export const percent = (share: number) => `${Math.round(share * 100)}%`

interface Tick {
  at: number
  label: string
}

export interface Line {
  points: Vec[]
  color: string
  dashed?: boolean
}

interface ChartProps {
  x: Vec
  y: Vec
  lines: readonly Line[]
  xTicks: readonly Tick[]
  yTicks: readonly Tick[]
  marker?: number
  level?: number
}

export function Chart({ x, y, lines, xTicks, yTicks, marker, level }: ChartProps) {
  const [width, height] = [x[1] - x[0], y[1] - y[0]]
  return (
    <Plane
      x={[x[0] - 0.13 * width, x[1] + 0.08 * width]}
      y={[y[0] - 0.13 * height, y[1] + 0.06 * height]}
      width={360}
      height={260}
      grid={false}
      axes={false}
    >
      {yTicks.map(({ at, label }) => (
        <g key={at}>
          <Segment from={[x[0], at]} to={[x[1], at]} color="var(--line)" dashed={false} width={1} />
          <Label at={[x[0] - 0.02 * width, at]} dy={4} color={C.muted} anchor="end" plain>
            {label}
          </Label>
        </g>
      ))}
      {xTicks.map(({ at, label }) => (
        <Label key={at} at={[at, y[0]]} dy={20} color={C.muted} plain>
          {label}
        </Label>
      ))}
      {level !== undefined && <Segment from={[x[0], level]} to={[x[1], level]} />}
      {marker !== undefined && <Segment from={[marker, y[0]]} to={[marker, y[1]]} color={C.ink} />}
      {lines.map(({ points, color, dashed }, i) => (
        <Path key={i} points={points} color={color} dashed={dashed} />
      ))}
    </Plane>
  )
}

export const ticks = (...values: number[]): Tick[] => values.map((at) => ({ at, label: String(at) }))

export const percentTicks = (...values: number[]): Tick[] => values.map((at) => ({ at, label: percent(at) }))

export const logTicks = (...values: number[]): Tick[] => values.map((value) => ({ at: Math.log10(value), label: String(value) }))
