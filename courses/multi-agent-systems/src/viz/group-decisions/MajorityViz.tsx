import { useState } from 'react'
import { majorityCorrect } from '../../lib/decisions'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const SIZES = range(11).map((i) => 2 * i + 1)
const percent = (share: number) => `${(share * 100).toFixed(0)}%`

export function MajorityViz() {
  const [accuracy, setAccuracy] = useState(0.7)
  const [agents, setAgents] = useState(3)
  const team = majorityCorrect(accuracy, agents)

  return (
    <Figure
      caption="The chance that a majority is right, for teams of 1 to 21 agents. It assumes two possible answers and agents that make their mistakes independently."
      controls={
        <>
          <Slider
            label="one agent is right"
            value={accuracy}
            onChange={setAccuracy}
            min={0.3}
            max={0.95}
            step={0.05}
            digits={2}
            color={C.muted}
          />
          <Slider label="agents who vote" value={agents} onChange={setAgents} min={1} max={21} step={2} digits={0} color={C.aqua} />
          <Divider />
          <Readout label="one agent" value={percent(accuracy)} color={C.muted} />
          <Readout label="the majority" value={percent(team)} color={team >= accuracy ? C.aqua : C.rose} />
        </>
      }
    >
      <Plane x={[-1.6, 22]} y={[-0.12, 1.06]} width={360} height={250} grid={false} axes={false}>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <Segment from={[0.5, v]} to={[22, v]} color="var(--faint)" width={1} dashed={v === 0.5} />
            <Label at={[0.1, v]} dy={4} anchor="end" color={C.muted} plain>
              {percent(v)}
            </Label>
          </g>
        ))}
        <Segment from={[1, accuracy]} to={[21, accuracy]} color={C.muted} />
        <Path points={SIZES.map((n) => [n, majorityCorrect(accuracy, n)])} color={team >= accuracy ? C.aqua : C.rose} />
        <Dot at={[agents, team]} color={team >= accuracy ? C.aqua : C.rose} r={7} />
        {[1, 5, 9, 13, 17, 21].map((n) => (
          <Label key={n} at={[n, -0.1]} color={C.muted} plain>
            {n}
          </Label>
        ))}
      </Plane>
    </Figure>
  )
}
