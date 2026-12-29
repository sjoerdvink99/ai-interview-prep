import { useState } from 'react'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { slope, study } from '../../lib/social'

export function LonelyViz() {
  const [effect, setEffect] = useState(0)
  const [pull, setPull] = useState(0.6)
  const [design, setDesign] = useState<'free' | 'assigned'>('free')
  const people = study(effect, pull, design === 'assigned')
  const seen = slope(people)
  return (
    <Figure
      caption="A simulation with 120 invented people. You set the truth with the sliders and then see what a study would find. Stronger dots were lonelier before the study."
      controls={
        <>
          <Slider label="true effect of the chatbot" value={effect} onChange={setEffect} min={-0.4} max={0.4} step={0.1} color={C.rose} />
          <Slider label="lonely people use it more" value={pull} onChange={setPull} min={0} max={0.9} step={0.1} color={C.violet} />
          <Segmented
            options={[
              { value: 'free', label: 'People choose' },
              { value: 'assigned', label: 'By lottery' },
            ]}
            value={design}
            onChange={setDesign}
          />
          <Divider />
          <Readout label="true effect" value={effect.toFixed(1)} color={C.rose} />
          <Readout label="effect the study sees" value={seen.toFixed(1)} color={C.blue} />
        </>
      }
    >
      <Plane x={[-3, 3]} y={[-3.3, 3]} width={350} height={320} grid={false} axes={false}>
        <Segment from={[-2.8, -2.7]} to={[2.8, -2.7]} color="var(--faint)" dashed={false} />
        <Segment from={[-2.8, -2.7]} to={[-2.8, 2.8]} color="var(--faint)" dashed={false} />
        {people.map((p, i) => (
          <g key={i} opacity={Math.min(1, Math.max(0.2, 0.55 + p.before * 0.3))}>
            <Dot at={[Math.max(-2.7, Math.min(2.8, p.use)), Math.max(-2.6, Math.min(2.8, p.after))]} color={C.violet} r={4} />
          </g>
        ))}
        <Path
          points={[
            [-2, -2 * seen],
            [2, 2 * seen],
          ]}
          color={C.blue}
        />
        <Label at={[0, -3.05]} color={C.muted} plain>
          use of the chatbot
        </Label>
        <Label at={[-1.4, 2.65]} color={C.muted} plain>
          loneliness after
        </Label>
      </Plane>
    </Figure>
  )
}
