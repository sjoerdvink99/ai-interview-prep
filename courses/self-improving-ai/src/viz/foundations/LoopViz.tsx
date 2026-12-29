import { useState } from 'react'
import { Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { runLoop } from '../../lib/loop'
import { Chart, ticks } from '../parts'

const ROUNDS = 60

export function LoopViz() {
  const [tested, setTested] = useState(false)
  const [seed, setSeed] = useState(7)
  const scores = runLoop({ goodIdeas: 0.3, testAccuracy: tested ? 1 : undefined, rounds: ROUNDS, seed })
  const color = tested ? C.aqua : C.rose
  return (
    <Figure
      caption="An invented system that changes itself 60 times. Three in ten changes help by one point, and the other seven hurt by one point."
      controls={
        <>
          <Toggle label="Test every change, keep what helps" checked={tested} onChange={setTested} />
          <Readout label="score after 60 rounds" value={scores[ROUNDS]} color={color} />
          <button className="button" onClick={() => setSeed(seed + 1)}>
            New changes
          </button>
        </>
      }
    >
      <Chart
        x={[0, ROUNDS]}
        y={[-40, 40]}
        xTicks={[
          { at: 0, label: '0' },
          { at: 30, label: '30 rounds' },
          { at: 60, label: '60' },
        ]}
        yTicks={ticks(-40, 0, 40)}
        lines={[{ points: scores.map((score, round) => [round, score]), color }]}
      />
    </Figure>
  )
}
