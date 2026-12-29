import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LEFT = 44
const FLOOR = 204
const UNIT_WIDTH = 72
const UNIT_HEIGHT = 170

export function ReboundBlockViz() {
  const [saving, setSaving] = useState(50)
  const [growth, setGrowth] = useState(1)
  const height = UNIT_HEIGHT * (1 - saving / 100)
  const width = UNIT_WIDTH * growth
  const total = (1 - saving / 100) * growth

  return (
    <Figure
      caption="The dashed block is today and the amber block is later. The area is the total energy."
      controls={
        <>
          <Slider
            label="energy saved per answer (%)"
            value={saving}
            onChange={setSaving}
            min={0}
            max={90}
            step={5}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="times as many answers"
            value={growth}
            onChange={setGrowth}
            min={0.5}
            max={4}
            step={0.5}
            digits={1}
            color={C.violet}
          />
          <Divider />
          <Readout label="total energy" value={`${Math.round(total * 100)}%`} color={total > 1 ? C.rose : C.amber} />
          <Readout label="compared with today" value={total > 1 ? 'more' : total < 1 ? 'less' : 'the same'} />
        </>
      }
    >
      <svg viewBox="0 0 360 236" role="img" aria-label={`Total energy is ${Math.round(total * 100)} percent of today`}>
        <rect x={LEFT} y={FLOOR - height} width={width} height={height} fill={total > 1 ? C.rose : C.amber} opacity={0.6} />
        <rect
          x={LEFT}
          y={FLOOR - UNIT_HEIGHT}
          width={UNIT_WIDTH}
          height={UNIT_HEIGHT}
          fill="none"
          stroke={C.ink}
          strokeWidth={2}
          strokeDasharray="5 4"
        />
        <path d={`M${LEFT} 24V${FLOOR}H350`} fill="none" stroke={C.muted} strokeWidth={1.5} />
        <text className="viz-text" x={LEFT + UNIT_WIDTH / 2} y={FLOOR - UNIT_HEIGHT - 8} textAnchor="middle">
          today
        </text>
        <text className="viz-text" x={350} y={226} textAnchor="end">
          number of answers →
        </text>
        <text className="viz-text" transform={`translate(26 ${FLOOR}) rotate(-90)`}>
          energy per answer →
        </text>
      </svg>
    </Figure>
  )
}
