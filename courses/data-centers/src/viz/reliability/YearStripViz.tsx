import { useState } from 'react'
import { downtimeHours, fmtDuration } from '../../lib/reliability'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Label } from './parts'

const LEVELS = ['90%', '99%', '99.9%', '99.99%', '99.999%'] as const
const COMPARISONS: Record<(typeof LEVELS)[number], string> = {
  '90%': 'a long summer holiday',
  '99%': 'a long weekend',
  '99.9%': 'a working day',
  '99.99%': 'a lunch break',
  '99.999%': 'boiling an egg',
}
const W = 360
const COLUMNS = 31
const DAYS = 365
const CELL = W / COLUMNS
const ROWS = Math.ceil(DAYS / COLUMNS)
const GRID_TOP = 22
const GRID_BOTTOM = GRID_TOP + ROWS * CELL
const STRIPS = [
  { name: 'zoom in on one day', hours: 24, ticks: 24 },
  { name: 'zoom in on one hour', hours: 1, ticks: 12 },
]

export function YearStripViz() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('99%')
  const hours = downtimeHours(Number.parseFloat(level) / 100)

  return (
    <Figure
      caption="Every small square is one day of a year. Rose is the time the service is down, drawn as one block at the start. When the block gets too small to see, look at the zoomed bars below."
      controls={
        <>
          <ControlLabel>The service works this share of the year</ControlLabel>
          <Segmented options={LEVELS} value={level} onChange={setLevel} />
          <Divider />
          <Readout label="down per year" value={fmtDuration(hours)} color={C.rose} />
          <Readout label="as long as" value={COMPARISONS[level]} />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${GRID_BOTTOM + 104}`}
        role="img"
        aria-label={`At ${level} the service is down for ${fmtDuration(hours)} a year`}
      >
        <Label x={0} y={12} anchor="start">
          one year, 365 days
        </Label>
        {Array.from({ length: DAYS }, (_, day) => {
          const [x, y] = [(day % COLUMNS) * CELL, GRID_TOP + Math.floor(day / COLUMNS) * CELL]
          const down = Math.min(1, Math.max(0, hours / 24 - day))
          return (
            <g key={day}>
              <rect x={x + 1} y={y + 1} width={CELL - 2} height={CELL - 2} rx={1.5} fill={C.aqua} opacity={0.35} />
              {down > 0 && <rect x={x + 1} y={y + 1} width={(CELL - 2) * down} height={CELL - 2} rx={1} fill={C.rose} />}
            </g>
          )
        })}
        {STRIPS.map((strip, i) => {
          const y = GRID_BOTTOM + 28 + i * 46
          const down = Math.min(1, hours / strip.hours)
          return (
            <g key={strip.name}>
              <Label x={0} y={y - 5} anchor="start">
                {strip.name}
              </Label>
              <rect x={1} y={y} width={W - 2} height={18} rx={3} fill={C.aqua} opacity={0.35} />
              <rect x={1} y={y} width={(W - 2) * down} height={18} rx={2} fill={C.rose} />
              {Array.from({ length: strip.ticks - 1 }, (_, tick) => (
                <line
                  key={tick}
                  x1={((tick + 1) / strip.ticks) * W}
                  x2={((tick + 1) / strip.ticks) * W}
                  y1={y}
                  y2={y + 18}
                  stroke="var(--surface)"
                />
              ))}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
