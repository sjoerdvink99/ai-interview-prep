import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { improve } from '../../lib/code'
import { Chart, ticks } from '../parts'

const ROUNDS = 20

export function ImproverViz() {
  const [growth, setGrowth] = useState(0.15)
  const [ceiling, setCeiling] = useState(100)
  const fixed = improve({ rounds: ROUNDS, growth: 0, ceiling })
  const growing = improve({ rounds: ROUNDS, growth, ceiling })
  return (
    <Figure
      caption="Quality of a program after repeated improvement. The numbers are invented. The ceiling stands for what the language model inside is able to write."
      controls={
        <>
          <Slider
            label="improver gets better by"
            value={growth}
            onChange={setGrowth}
            min={0}
            max={0.3}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Slider
            label="ceiling set by the model"
            value={ceiling}
            onChange={setCeiling}
            min={40}
            max={100}
            step={10}
            digits={0}
            color={C.ink}
          />
          <Divider />
          <Readout label="fixed improver" value={Math.round(fixed[ROUNDS].program)} color={C.muted} />
          <Readout label="improved improver" value={Math.round(growing[ROUNDS].program)} color={C.violet} />
        </>
      }
    >
      <Chart
        x={[0, ROUNDS]}
        y={[0, 100]}
        xTicks={[
          { at: 0, label: '0' },
          { at: 10, label: '10 rounds' },
          { at: 20, label: '20' },
        ]}
        yTicks={ticks(0, 50, 100)}
        level={ceiling}
        lines={[
          { points: fixed.map(({ round, program }) => [round, program]), color: C.muted },
          { points: growing.map(({ round, program }) => [round, program]), color: C.violet },
        ]}
      />
    </Figure>
  )
}
