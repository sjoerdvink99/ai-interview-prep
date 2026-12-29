import { useState } from 'react'
import { freeShare } from '../../lib/fiber'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const CABLES_PER_DOT = 10
const PER_ROW = 20
const LEFT = 90
const SIZE = 156
const CELL = SIZE / PER_ROW
const TOP = 84
const BOTTOM = TOP + SIZE
const DOT_ROWS = 18
const ROW_HEIGHT = SIZE / DOT_ROWS

export function CableAirViz() {
  const [cables, setCables] = useState(300)
  const free = freeShare(cables)
  const arrows = range(5)

  return (
    <Figure
      caption="A slice through the space under a raised floor, 60 cm wide and 60 cm high. Cold air flows through it toward the racks. Every dot stands for 10 cables of about 1 cm."
      controls={
        <>
          <Slider
            label="cables under the floor"
            value={cables}
            onChange={setCables}
            min={0}
            max={2700}
            step={100}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="space left for air" value={`${Math.round(free * 100)}%`} color={C.blue} />
        </>
      }
    >
      <svg viewBox="0 0 360 256" role="img" aria-label={`${cables} cables leave ${Math.round(free * 100)} percent of the space for air`}>
        <rect x={LEFT} y={TOP} width={SIZE} height={SIZE} fill={C.blue} opacity={0.2} />
        {range(cables / CABLES_PER_DOT).map((i) => (
          <circle
            key={i}
            cx={LEFT + ((i % PER_ROW) + 0.5) * CELL}
            cy={BOTTOM - (Math.floor(i / PER_ROW) + 0.5) * ROW_HEIGHT}
            r={3.7}
            fill={C.orange}
          />
        ))}
        <path
          d={`M${LEFT - 60} ${TOP}H${LEFT}M${LEFT + SIZE} ${TOP}H${LEFT + SIZE + 60}M${LEFT - 60} ${BOTTOM}H${LEFT + SIZE + 60}`}
          stroke={C.ink}
          strokeWidth={5}
        />
        <path d={`M${LEFT} ${TOP}H${LEFT + SIZE}`} stroke={C.ink} strokeWidth={5} strokeDasharray="10 8" />
        {arrows.map((i) => {
          const x = LEFT + 18 + i * 30
          const length = 12 + free * 44
          return (
            <path
              key={i}
              d={`M${x} ${TOP - 8}V${TOP - 8 - length}m-6 7l6 -7l6 7`}
              stroke={C.blue}
              strokeWidth={1 + free * 4}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        })}
        <text className="viz-text" x={LEFT + SIZE + 12} y={42}>
          cold air
        </text>
        <text className="viz-text" x={LEFT + SIZE + 12} y={TOP + 20}>
          floor tile
        </text>
        <text className="viz-text" x={LEFT + SIZE + 12} y={BOTTOM - 14}>
          cables
        </text>
      </svg>
    </Figure>
  )
}
