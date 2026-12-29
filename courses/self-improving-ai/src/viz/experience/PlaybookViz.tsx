import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { playbook } from '../../lib/memory'
import { Chart, ticks } from '../parts'

const ROUNDS = 30

export function PlaybookViz() {
  const [lost, setLost] = useState(0.2)
  const points = playbook({ rounds: ROUNDS, learned: 3, lost })
  const last = points[ROUNDS]
  return (
    <Figure
      caption="Useful lessons in memory when the agent learns three new ones per task. The numbers are invented."
      controls={
        <>
          <Slider label="share lost per rewrite" value={lost} onChange={setLost} min={0} max={0.5} step={0.05} digits={2} color={C.rose} />
          <Divider />
          <Readout label="add items" value={last.added} color={C.aqua} />
          <Readout label="rewrite everything" value={Math.round(last.rewritten)} color={C.rose} />
        </>
      }
    >
      <Chart
        x={[0, ROUNDS]}
        y={[0, 90]}
        xTicks={[
          { at: 0, label: '0' },
          { at: 15, label: '15 tasks' },
          { at: 30, label: '30' },
        ]}
        yTicks={ticks(0, 30, 60, 90)}
        lines={[
          { points: points.map(({ round, added }) => [round, added]), color: C.aqua },
          { points: points.map(({ round, rewritten }) => [round, rewritten]), color: C.rose },
        ]}
      />
    </Figure>
  )
}
