import type { ReactNode } from 'react'
import { C, Label, Plane, Segment } from '@core/viz/Plane'

interface Axis {
  range: [number, number]
  ticks: readonly number[]
  label: string
  format?: (value: number) => string
}

interface ChartProps {
  x: Axis
  y: Axis
  width?: number
  height?: number
  children: ReactNode
}

const MARGIN = { left: 46, right: 14, top: 26, bottom: 44 }

export function Chart({ x, y, width = 460, height = 330, children }: ChartProps) {
  const perX = (x.range[1] - x.range[0]) / (width - MARGIN.left - MARGIN.right)
  const perY = (y.range[1] - y.range[0]) / (height - MARGIN.top - MARGIN.bottom)
  const show = (axis: Axis, value: number) => (axis.format ?? String)(value)
  return (
    <Plane
      x={[x.range[0] - MARGIN.left * perX, x.range[1] + MARGIN.right * perX]}
      y={[y.range[0] - MARGIN.bottom * perY, y.range[1] + MARGIN.top * perY]}
      width={width}
      height={height}
      grid={false}
      axes={false}
    >
      {y.ticks.map((tick) => (
        <g key={`y${tick}`}>
          <Segment from={[x.range[0], tick]} to={[x.range[1], tick]} color="var(--grid)" width={1} dashed={false} />
          <Label at={[x.range[0] - 7 * perX, tick]} dy={4} anchor="end" color={C.muted} plain>
            {show(y, tick)}
          </Label>
        </g>
      ))}
      <Segment from={[x.range[0], y.range[0]]} to={[x.range[1], y.range[0]]} color={C.faint} dashed={false} />
      {x.ticks.map((tick) => (
        <Label key={`x${tick}`} at={[tick, y.range[0]]} dy={17} color={C.muted} plain>
          {show(x, tick)}
        </Label>
      ))}
      <Label at={[(x.range[0] + x.range[1]) / 2, y.range[0]]} dy={37} color={C.muted} plain>
        {x.label}
      </Label>
      <Label at={[x.range[0] - 40 * perX, y.range[1]]} dy={-14} anchor="start" color={C.muted} plain>
        {y.label}
      </Label>
      {children}
    </Plane>
  )
}
