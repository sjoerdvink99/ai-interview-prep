import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { challengerReward } from '../../lib/tasks'
import { Chart, percentTicks, ticks } from '../parts'

const verdict = (right: number) => (right <= 2 ? 'too hard' : right >= 8 ? 'too easy' : 'about right')

export function DifficultyViz() {
  const [right, setRight] = useState(9)
  const share = right / 10
  return (
    <Figure
      caption="Reward of the challenger in R-Zero. The solver answers one question ten times, and the reward depends on how often it gives its most common answer."
      controls={
        <>
          <Slider
            label="agreeing answers out of 10"
            value={right}
            onChange={setRight}
            min={0}
            max={10}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Readout label="reward" value={challengerReward(share).toFixed(1)} color={C.violet} />
          <Readout label="this question is" value={verdict(right)} />
        </>
      }
    >
      <Chart
        x={[0, 1]}
        y={[0, 1]}
        xTicks={percentTicks(0, 0.5, 1)}
        yTicks={ticks(0, 0.5, 1)}
        marker={share}
        lines={[{ points: linspace(0, 1, 21).map((p) => [p, challengerReward(p)]), color: C.violet }]}
      />
    </Figure>
  )
}
