import { useState } from 'react'
import { fish, LAKE, MONTHS } from '../../lib/games'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Text } from '@core/viz/drawing'

const WIDTH = 360 / MONTHS
const HEIGHT = 150
const y = (tons: number) => 24 + (1 - tons / LAKE) * HEIGHT

export function LakeViz() {
  const [others, setOthers] = useState(10)
  const [yours, setYours] = useState(10)
  const months = fish(others, yours)
  const total = months.reduce((sum, { caught }) => sum + caught, 0)
  const empty = months.findIndex(({ before }) => before === 0)

  return (
    <Figure
      caption="Five agents fish in one lake that holds 100 tons. What is left doubles every month, up to 100 tons. The blue bar is the fish at the start of the month, and the faded top is the catch."
      controls={
        <>
          <Slider
            label="tons for each of the others"
            value={others}
            onChange={setOthers}
            min={0}
            max={20}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider label="tons for you" value={yours} onChange={setYours} min={0} max={40} step={1} digits={0} color={C.orange} />
          <Divider />
          <Readout label="your first catch" value={`${yours} tons`} color={C.orange} />
          <Readout label="everyone, whole year" value={`${Math.round(total)} tons`} color={C.blue} />
          <Readout
            label="the lake"
            value={empty < 0 ? 'survives the year' : `is empty in month ${empty + 1}`}
            color={empty < 0 ? C.aqua : C.rose}
          />
        </>
      }
    >
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label={empty < 0 ? 'The lake survives the year' : `The lake is empty in month ${empty + 1}`}
      >
        {months.map(({ before, caught }, i) => (
          <g key={i}>
            <rect x={i * WIDTH + 2} y={y(before)} width={WIDTH - 4} height={y(0) - y(before)} rx={3} fill={C.blue} opacity={0.3} />
            <rect x={i * WIDTH + 2} y={y(caught)} width={WIDTH - 4} height={y(0) - y(caught)} rx={3} fill={C.blue} />
            <Text x={(i + 0.5) * WIDTH} y={192}>
              {i + 1}
            </Text>
          </g>
        ))}
        <line x1={0} x2={360} y1={y(0)} y2={y(0)} stroke={C.muted} />
        <line x1={0} x2={360} y1={y(50)} y2={y(50)} stroke={C.ink} strokeDasharray="4 4" />
        <Text x={358} y={y(50) - 5} anchor="end" color={C.ink}>
          50 tons is safe
        </Text>
      </svg>
    </Figure>
  )
}
