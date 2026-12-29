import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { breakEvenGrowth, yearlyFactor } from '../../lib/resources'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const YEARS = 8
const LINES = [
  { power: 3, label: '1,000×' },
  { power: 2, label: '100×' },
  { power: 1, label: '10×' },
  { power: 0, label: 'today' },
  { power: -1, label: '1/10' },
  { power: -2, label: '1/100' },
  { power: -3, label: '1/1,000' },
]

const times = (x: number) => `${x.toFixed(x >= 10 ? 0 : x >= 1 ? 1 : x >= 0.01 ? 2 : 4)}×`

export function ReboundViz() {
  const [saving, setSaving] = useState(30)
  const [growth, setGrowth] = useState(60)
  const [year, setYear] = useState(YEARS)

  const factor = yearlyFactor(saving / 100, growth / 100)
  const change = Math.round((factor - 1) * 100)
  const curves = [
    { id: 'energy per answer', yearly: 1 - saving / 100, color: C.blue, width: 2.5 },
    { id: 'number of answers', yearly: 1 + growth / 100, color: C.violet, width: 2.5 },
    { id: 'total energy', yearly: factor, color: C.amber, width: 4 },
  ]

  return (
    <Figure
      caption="Everything is compared with today. Every line up is ten times more, and every line down is ten times less."
      controls={
        <>
          <Slider
            label="saved per answer each year (%)"
            value={saving}
            onChange={setSaving}
            min={0}
            max={60}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="more answers each year (%)"
            value={growth}
            onChange={setGrowth}
            min={0}
            max={150}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Slider label="years from now" value={year} onChange={setYear} min={0} max={YEARS} step={1} digits={0} />
          <Divider />
          {curves.map((c) => (
            <Readout key={c.id} label={c.id} value={times(c.yearly ** year)} color={c.color} />
          ))}
          <Readout label="total, per year" value={`${change > 0 ? '+' : ''}${change}%`} />
          <Readout label="growth that keeps it flat" value={`${Math.round(breakEvenGrowth(saving / 100) * 100)}%`} />
        </>
      }
    >
      <Plane x={[-1.9, YEARS]} y={[-4, 3.6]} width={360} height={290} grid={false} axes={false}>
        {LINES.map(({ power, label }) => (
          <g key={power}>
            <Segment from={[0, power]} to={[YEARS, power]} color={power ? C.faint : C.muted} dashed={power !== 0} width={power ? 1 : 2} />
            <Label at={[-1.88, power]} dy={4} anchor="start" color={C.muted} plain>
              {label}
            </Label>
          </g>
        ))}
        {[2, 4, 6, 8].map((t) => (
          <Label key={t} at={[t, -4]} dy={-6} anchor={t === YEARS ? 'end' : 'middle'} color={C.muted} plain>
            {`${t} years`}
          </Label>
        ))}
        {curves.map((c) => (
          <Path key={c.id} points={linspace(0, YEARS, 41).map((t) => [t, t * Math.log10(c.yearly)])} color={c.color} width={c.width} />
        ))}
        {curves.map((c) => (
          <Dot key={c.id} at={[year, year * Math.log10(c.yearly)]} color={c.color} r={c.width + 2.5} />
        ))}
      </Plane>
    </Figure>
  )
}
