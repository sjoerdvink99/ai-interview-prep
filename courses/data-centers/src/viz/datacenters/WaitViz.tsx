import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LONGEST = 10
const PROJECTS = [
  { name: 'the building itself', from: 1, to: 2 },
  { name: 'transformers and other big machines', from: 1, to: 5 },
  { name: 'a large new grid connection', from: 3, to: 7 },
  { name: 'a new high-voltage power line', from: 4, to: 8 },
]

const HALO = { fill: C.ink, stroke: 'var(--surface)', strokeWidth: 5, paintOrder: 'stroke' } as const
const ROW = 42
const x = (years: number) => 6 + (years / LONGEST) * 348

export function WaitViz() {
  const [years, setYears] = useState(2)
  const bottom = (PROJECTS.length + 1) * ROW

  return (
    <Figure
      caption="Everything starts today. A solid bar is the shortest typical wait, and the pale part runs to the longest. The violet dots are new GPU generations, one a year."
      controls={
        <>
          <Slider label="years from now" value={years} onChange={setYears} min={0} max={LONGEST} step={0.5} digits={1} color={C.orange} />
          <Divider />
          <Readout label="new GPU generations" value={Math.floor(years)} color={C.violet} />
          <Readout label="could be ready" value={`${PROJECTS.filter(({ from }) => years >= from).length} of 4`} />
          <Readout label="surely ready" value={`${PROJECTS.filter(({ to }) => years >= to).length} of 4`} color={C.aqua} />
        </>
      }
    >
      <svg viewBox={`0 0 360 ${bottom + 22}`} role="img" aria-label={`What can be ready after ${years} years`}>
        <line x1={x(years)} x2={x(years)} y1={8} y2={bottom} stroke={C.orange} strokeWidth={2.5} />
        <text className="viz-text" x={6} y={14} style={HALO}>
          new GPU generations
        </text>
        {Array.from({ length: LONGEST }, (_, i) => (
          <circle key={i} cx={x(i + 1)} cy={27} r={6} fill={C.violet} opacity={years >= i + 1 ? 1 : 0.25} />
        ))}
        {PROJECTS.map(({ name, from, to }, i) => {
          const y = (i + 1) * ROW
          const color = years >= to ? C.aqua : C.amber
          return (
            <g key={name}>
              <text className="viz-text" x={6} y={y + 14} style={HALO}>
                {name}
              </text>
              <rect x={x(0)} y={y + 20} width={x(from) - x(0)} height={14} rx={3} fill={color} opacity={0.9} />
              <rect x={x(from)} y={y + 20} width={x(to) - x(from)} height={14} rx={3} fill={color} opacity={0.35} />
            </g>
          )
        })}
        {[0, 2, 4, 6, 8].map((year) => (
          <text key={year} className="viz-text" x={x(year)} y={bottom + 16} textAnchor={year ? 'middle' : 'start'}>
            {year}
          </text>
        ))}
        <text className="viz-text" x={x(LONGEST)} y={bottom + 16} textAnchor="end">
          10 years
        </text>
      </svg>
    </Figure>
  )
}
