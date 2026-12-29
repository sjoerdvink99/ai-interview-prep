import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { deferred, type Expert } from '../../lib/teams'
import { percent } from '../parts'

export function DeferViz() {
  const [expert, setExpert] = useState<Expert>('different')
  const [share, setShare] = useState(0)
  const curve = linspace(0, 1, 50).map((x): [number, number] => [x, deferred(expert, x)])
  const team = deferred(expert, share)
  return (
    <Figure
      caption="Invented accuracies. The AI gives you the cases it finds hardest first. The curve shows how often the pair is right."
      controls={
        <>
          <Segmented
            options={[
              { value: 'different', label: 'Hard cases differ' },
              { value: 'same', label: 'Same hard cases' },
            ]}
            value={expert}
            onChange={setExpert}
          />
          <Slider
            label="share of cases for you"
            value={share}
            onChange={setShare}
            min={0}
            max={1}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Divider />
          <Readout label="AI alone" value={percent(deferred(expert, 0))} color={C.blue} />
          <Readout label="you alone" value={percent(deferred(expert, 1))} color={C.violet} />
          <Readout label="together" value={percent(team)} color={C.aqua} />
        </>
      }
    >
      <Plane x={[-0.16, 1.05]} y={[0.575, 0.96]} width={350} height={270} grid={false} axes={false}>
        <Segment from={[0, 0.62]} to={[1, 0.62]} color="var(--faint)" dashed={false} />
        {[0.7, 0.8, 0.9].map((y) => (
          <g key={y}>
            <Segment from={[0, y]} to={[1, y]} color="var(--faint)" />
            <Label at={[-0.08, y]} color={C.muted}>
              {percent(y)}
            </Label>
          </g>
        ))}
        <Path points={curve} color={C.aqua} />
        <Dot at={[share, team]} color={C.ink} r={7} />
        <Label at={[0.1, 0.6]} color={C.blue} plain>
          AI does all
        </Label>
        <Label at={[0.88, 0.6]} color={C.violet} plain>
          you do all
        </Label>
      </Plane>
    </Figure>
  )
}
