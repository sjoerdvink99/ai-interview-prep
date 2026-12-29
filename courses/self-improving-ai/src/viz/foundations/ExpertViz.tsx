import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { expertIteration } from '../../lib/loop'
import { Chart, ticks } from '../parts'

const ROUNDS = 8

export function ExpertViz() {
  const [boost, setBoost] = useState(20)
  const [copied, setCopied] = useState(0.5)
  const rounds = expertIteration({ rounds: ROUNDS, boost, copied })
  const last = rounds[ROUNDS]
  return (
    <Figure
      caption="Strength of a player that answers at once and of the same player with time to search. The numbers are invented, and in a real game the gain gets smaller near perfect play."
      controls={
        <>
          <Slider label="gain from searching" value={boost} onChange={setBoost} min={0} max={30} step={5} digits={0} color={C.orange} />
          <Slider label="share copied into the network" value={copied} onChange={setCopied} min={0} max={1} step={0.1} color={C.blue} />
          <Divider />
          <Readout label="with search" value={Math.round(last.slow)} color={C.orange} />
          <Readout label="at once" value={Math.round(last.fast)} color={C.blue} />
        </>
      }
    >
      <Chart
        x={[0, ROUNDS]}
        y={[0, 300]}
        xTicks={[
          { at: 0, label: '0' },
          { at: 4, label: '4 rounds' },
          { at: 8, label: '8' },
        ]}
        yTicks={ticks(0, 100, 200, 300)}
        lines={[
          { points: rounds.map(({ slow }, i) => [i, slow]), color: C.orange },
          { points: rounds.map(({ fast }, i) => [i, fast]), color: C.blue },
        ]}
      />
    </Figure>
  )
}
