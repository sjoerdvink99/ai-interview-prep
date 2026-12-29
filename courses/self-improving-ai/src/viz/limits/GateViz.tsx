import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { updates } from '../../lib/limits'
import { Chart, ticks } from '../parts'

const ROUNDS = 30

export function GateViz() {
  const [allowed, setAllowed] = useState(4)
  const { points, kept } = updates({ rounds: ROUNDS, allowedLoss: allowed })
  const last = points[ROUNDS]
  return (
    <Figure
      caption="Thirty invented updates. Each one helps with new tasks, and most of them hurt old tasks a little. The gate rejects an update that hurts old tasks too much."
      controls={
        <>
          <Slider label="loss allowed on old tasks" value={allowed} onChange={setAllowed} min={0} max={4} step={0.5} color={C.ink} />
          <Divider />
          <Readout label="new tasks" value={Math.round(last.fresh)} color={C.blue} />
          <Readout label="old tasks" value={Math.round(last.old)} color={C.orange} />
          <Readout label="updates kept" value={`${kept} of ${ROUNDS}`} />
        </>
      }
    >
      <Chart
        x={[0, ROUNDS]}
        y={[0, 100]}
        xTicks={[
          { at: 0, label: '0' },
          { at: 15, label: '15 updates' },
          { at: 30, label: '30' },
        ]}
        yTicks={ticks(0, 50, 100)}
        lines={[
          { points: points.map(({ round, fresh }) => [round, fresh]), color: C.blue },
          { points: points.map(({ round, old }) => [round, old]), color: C.orange },
        ]}
      />
    </Figure>
  )
}
