import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { actThreshold, bestAction, expectedAct, expectedAsk, expectedWait, type Utilities } from '../../lib/initiative'
import { percent } from '../parts'

const WORDS = { act: 'acting', ask: 'asking', wait: 'waiting' }
const COLORS = { act: C.aqua, ask: C.amber, wait: C.muted }

export function InitiativeViz() {
  const [p, setP] = useState(0.4)
  const [damage, setDamage] = useState(6)
  const [asking, setAsking] = useState(1)
  const u: Utilities = { helpWanted: 10, helpUnwanted: 10 - damage - 2, missedNeed: 2, quietAndFine: 8 }
  const values = { act: expectedAct(p, u), ask: expectedAsk(p, u, asking), wait: expectedWait(p, u) }
  const best = bestAction(p, u, asking)
  const line = (value: (p: number) => number) => linspace(0, 1, 30).map((x): [number, number] => [x, value(x)])
  return (
    <Figure
      caption="How much each choice is worth to the user, on an invented scale. The best choice is the highest line. Adapted from Horvitz (1999), Figures 4 to 6."
      controls={
        <>
          <Slider label="chance that you want help" value={p} onChange={setP} min={0} max={1} step={0.05} digits={2} color={C.ink} />
          <Slider label="harm of unwanted help" value={damage} onChange={setDamage} min={1} max={12} step={1} digits={0} color={C.rose} />
          <Slider label="cost of a question" value={asking} onChange={setAsking} min={0} max={5} step={0.5} color={C.amber} />
          <Divider />
          {(['act', 'ask', 'wait'] as const).map((action) => (
            <Readout key={action} label={`worth of ${WORDS[action]}`} value={values[action].toFixed(1)} color={COLORS[action]} />
          ))}
          <Readout label="best choice" value={WORDS[best]} />
          <Readout label="act beats wait above" value={percent(actThreshold(u))} />
        </>
      }
    >
      <Plane x={[-0.1, 1.1]} y={[-6, 11.5]} width={360} height={260} grid={false} axes={false}>
        <Segment from={[0, -4.5]} to={[1, -4.5]} color="var(--faint)" dashed={false} />
        {[0, 0.5, 1].map((v) => (
          <Label key={v} at={[v, -5.7]} color={C.muted} plain>
            {percent(v)}
          </Label>
        ))}
        <Path points={line((x) => expectedWait(x, u))} color={C.muted} />
        <Path points={line((x) => expectedAsk(x, u, asking))} color={C.amber} />
        <Path points={line((x) => expectedAct(x, u))} color={C.aqua} />
        <Segment from={[p, -4.5]} to={[p, 11]} color={C.ink} />
        {(['wait', 'ask', 'act'] as const).map((action) => (
          <Dot key={action} at={[p, values[action]]} color={COLORS[action]} r={action === best ? 7 : 4} />
        ))}
      </Plane>
    </Figure>
  )
}
