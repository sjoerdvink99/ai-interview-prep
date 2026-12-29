import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { selfReward } from '../../lib/training'
import { Chart, ticks } from '../parts'

const ROUNDS = 12

export function JudgeViz() {
  const [growth, setGrowth] = useState(0)
  const points = selfReward(ROUNDS, growth / 100)
  const last = points[ROUNDS]
  return (
    <Figure
      caption="A simple invented model. In each round, the writer closes half of the distance to what the judge can still recognize as better."
      controls={
        <>
          <Slider
            label="% the judge improves per round"
            value={growth}
            onChange={setGrowth}
            min={0}
            max={15}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Divider />
          <Readout label="judge" value={Math.round(last.judge)} color={C.violet} />
          <Readout label="writer" value={Math.round(last.writer)} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={[0, ROUNDS]}
        y={[0, 100]}
        xTicks={[
          { at: 0, label: '0' },
          { at: 6, label: '6 rounds' },
          { at: 12, label: '12' },
        ]}
        yTicks={ticks(0, 50, 100)}
        lines={[
          { points: points.map(({ round, judge }) => [round, judge]), color: C.violet, dashed: true },
          { points: points.map(({ round, writer }) => [round, writer]), color: C.aqua },
        ]}
      />
    </Figure>
  )
}
