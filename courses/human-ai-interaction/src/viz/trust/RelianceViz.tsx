import { useState } from 'react'
import { clamp, type Vec } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Handle, Label, Plane, Segment } from '@core/viz/Plane'
import { teamAccuracy } from '../../lib/reliance'
import { percent } from '../parts'

export function RelianceViz() {
  const [point, setPoint] = useState<Vec>([0.2, 0.9])
  const [person, setPerson] = useState(0.7)
  const [ai, setAi] = useState(0.8)
  const team = teamAccuracy(person, ai, { resistsBadAdvice: point[0], followsGoodAdvice: point[1] })
  const best = Math.max(person, ai)
  return (
    <Figure
      caption="The two measures of Schemmer et al. (2023). Up means that you follow more good advice. Right means that you resist more bad advice. The team score is computed, and it assumes that you and the AI make mistakes independently."
      controls={
        <>
          <Slider label="you alone" value={person} onChange={setPerson} min={0.5} max={0.95} step={0.05} digits={2} color={C.violet} />
          <Slider label="AI alone" value={ai} onChange={setAi} min={0.5} max={0.95} step={0.05} digits={2} color={C.blue} />
          <Divider />
          <Readout label="follows good advice" value={percent(point[1])} />
          <Readout label="resists bad advice" value={percent(point[0])} />
          <Readout label="team accuracy" value={percent(team)} color={team > best ? C.aqua : C.rose} />
          <Readout label="best of the two alone" value={percent(best)} />
        </>
      }
    >
      <Plane x={[-0.09, 1.06]} y={[-0.13, 1.08]} width={340} grid={false} axes={false}>
        <Segment from={[0, 0]} to={[1, 0]} color="var(--faint)" dashed={false} />
        <Segment from={[0, 0]} to={[0, 1]} color="var(--faint)" dashed={false} />
        <Segment from={[0, 1]} to={[1, 0]} color={C.muted} />
        <Dot at={[1, 1]} color={C.aqua} r={8} />
        <Dot at={[0, 1]} color={C.rose} r={5} />
        <Dot at={[1, 0]} color={C.amber} r={5} />
        <Label at={[0.86, 0.9]} color={C.aqua} plain>
          ideal
        </Label>
        <Label at={[0.22, 1.04]} color={C.rose} plain>
          always follow
        </Label>
        <Label at={[0.82, 0.07]} color={C.amber} plain>
          never follow
        </Label>
        <Label at={[0.5, -0.09]} color={C.muted} plain>
          resists bad advice
        </Label>
        <Handle at={point} onChange={([x, y]) => setPoint([clamp(x, 0, 1), clamp(y, 0, 1)])} color={C.ink} />
      </Plane>
    </Figure>
  )
}
