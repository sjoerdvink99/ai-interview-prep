import { useState } from 'react'
import { PUE } from '../../lib/facility'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const PRESETS = { 'best fleets': PUE.hyperscale, 'large sites': PUE.largeNew, 'world average': PUE.average }
type Preset = keyof typeof PRESETS

const CELL = 15
const EXTRA_X = 200
const TOP = 28

export function PueBlocksViz() {
  const [pue, setPue] = useState(PUE.average)
  const extra = Math.round((pue - 1) * 100)
  const preset = (Object.keys(PRESETS) as Preset[]).find((name) => PRESETS[name] === pue)

  return (
    <Figure
      caption="Every square is 1 kWh. The left block is energy that reaches the computers. The right block is what the building uses on top."
      controls={
        <>
          <ControlLabel>Typical values</ControlLabel>
          <Segmented<Preset | ''>
            options={Object.keys(PRESETS) as Preset[]}
            value={preset ?? ''}
            onChange={(name) => name && setPue(PRESETS[name])}
          />
          <Slider label="PUE" value={pue} onChange={setPue} min={1} max={2} step={0.01} digits={2} color={C.amber} />
          <Divider />
          <Readout label="computers" value="100 kWh" color={C.violet} />
          <Readout label="extra for the building" value={`${extra} kWh`} color={C.amber} />
          <Readout label="total" value={`${100 + extra} kWh`} />
        </>
      }
    >
      <svg viewBox="0 0 360 186" role="img" aria-label={`100 squares of computing and ${extra} squares of overhead`}>
        <text className="viz-text" x={4} y={16}>
          100 for computers
        </text>
        <text className="viz-text" x={EXTRA_X} y={16}>
          {extra} extra
        </text>
        {Array.from({ length: 100 }, (_, i) => {
          const [cx, cy] = [(i % 10) * CELL, TOP + Math.floor(i / 10) * CELL]
          return (
            <g key={i}>
              <rect x={4 + cx} y={cy} width={CELL - 3} height={CELL - 3} rx={2} fill={C.violet} opacity={0.75} />
              <rect
                x={EXTRA_X + cx}
                y={cy}
                width={CELL - 3}
                height={CELL - 3}
                rx={2}
                fill={i < extra ? C.amber : C.faint}
                opacity={i < extra ? 0.95 : 0.3}
              />
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
