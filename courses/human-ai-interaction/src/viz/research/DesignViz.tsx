import { useState } from 'react'
import { Choices } from '@core/viz/Choices'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Plane, Segment } from '@core/viz/Plane'
import { estimate, type Design } from '../../lib/studies'

const DESIGNS: readonly { value: Design; label: string }[] = [
  { value: 'between', label: 'Two groups, one tool each' },
  { value: 'within', label: 'Everyone uses both, old tool first' },
  { value: 'balanced', label: 'Everyone uses both, half start with the new tool' },
]

export function DesignViz() {
  const [design, setDesign] = useState<Design>('between')
  const [participants, setParticipants] = useState(24)
  const [truth, setTruth] = useState(5)
  const { center, low, high } = estimate(design, participants, truth)
  const clear = low > 0 || high < 0
  return (
    <Figure
      caption="A computed example. People differ by about 15 points and vary by about 6 from task to task. The second task goes 4 points better through practice. The bar holds the true value in 95% of studies if the design has no other error."
      controls={
        <>
          <Choices options={DESIGNS} value={design} onChange={setDesign} />
          <Slider
            label="participants"
            value={participants}
            onChange={setParticipants}
            min={8}
            max={200}
            step={4}
            digits={0}
            color={C.blue}
          />
          <Slider label="true gain of the new tool" value={truth} onChange={setTruth} min={0} max={10} step={1} digits={0} color={C.aqua} />
          <Divider />
          <Readout label="the study finds about" value={center.toFixed(0)} color={C.blue} />
          <Readout label="clearly not zero" value={clear ? 'yes' : 'no'} color={clear ? C.aqua : C.rose} />
        </>
      }
    >
      <Plane x={[-21, 31]} y={[-1.5, 2.3]} width={350} height={230} grid={false} axes={false}>
        <Segment from={[-20, 0]} to={[30, 0]} color="var(--faint)" dashed={false} />
        {[-20, -10, 0, 10, 20, 30].map((x) => (
          <Label key={x} at={[x * 0.97, -0.45]} color={C.muted}>
            {x}
          </Label>
        ))}
        <Segment from={[0, 0]} to={[0, 1.9]} color={C.muted} />
        <Segment from={[truth, 0]} to={[truth, 1.9]} color={C.aqua} width={2} />
        <Label at={[truth + 5, 2.05]} color={C.aqua} plain>
          truth
        </Label>
        <Segment from={[Math.max(low, -20), 1]} to={[Math.min(high, 30), 1]} color={C.blue} dashed={false} width={6} />
        <Dot at={[center, 1]} color={C.blue} r={8} />
        <Label at={[5, -1.1]} color={C.muted} plain>
          gain in points
        </Label>
      </Plane>
    </Figure>
  )
}
