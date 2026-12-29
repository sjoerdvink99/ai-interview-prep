import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { progressPerRound, testAccuracyNeeded } from '../../lib/loop'
import { Chart, percent, percentTicks, ticks } from '../parts'

export function SignalViz() {
  const [good, setGood] = useState(0.2)
  const [accuracy, setAccuracy] = useState(0.7)
  const progress = 100 * progressPerRound(good, accuracy)
  const needed = testAccuracyNeeded(good)
  const color = progress > 0.01 ? C.aqua : C.rose
  return (
    <Figure
      caption="Average change of the score after 100 rounds. A good idea is worth one point and a bad idea costs one point. The upright line marks your test."
      controls={
        <>
          <Slider label="share of good ideas" value={good} onChange={setGood} min={0.05} max={0.95} step={0.05} digits={2} color={C.blue} />
          <Slider
            label="accuracy of the test"
            value={accuracy}
            onChange={setAccuracy}
            min={0.5}
            max={1}
            step={0.01}
            digits={2}
            color={C.ink}
          />
          <Divider />
          <Readout label="change in 100 rounds" value={`${progress > 0 ? '+' : ''}${progress.toFixed(0)}`} color={color} />
          <Readout label="accuracy needed" value={percent(needed)} />
        </>
      }
    >
      <Chart
        x={[0.5, 1]}
        y={[-100, 100]}
        xTicks={percentTicks(0.5, 0.75, 1)}
        yTicks={ticks(-100, 0, 100)}
        marker={accuracy}
        lines={[{ points: linspace(0.5, 1, 20).map((q) => [q, 100 * progressPerRound(good, q)]), color }]}
      />
    </Figure>
  )
}
