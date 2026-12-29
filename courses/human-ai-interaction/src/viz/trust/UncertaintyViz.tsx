import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { calibrationRows, checkBelow } from '../../lib/reliance'
import { percent } from '../parts'

export function UncertaintyViz() {
  const [overconfidence, setOverconfidence] = useState(0)
  const [threshold, setThreshold] = useState(0.8)
  const rows = calibrationRows(overconfidence)
  const { checked, accuracy } = checkBelow(overconfidence, threshold)
  return (
    <Figure
      caption="An invented AI with five groups of answers. You check every answer below your line, and you are right in 90% of the answers you check."
      controls={
        <>
          <Slider
            label="overconfidence of the AI"
            value={overconfidence}
            onChange={setOverconfidence}
            min={0}
            max={1}
            step={0.1}
            color={C.rose}
          />
          <Slider label="check below" value={threshold} onChange={setThreshold} min={0.5} max={1} step={0.1} color={C.ink} />
          <Divider />
          <Readout label="answers you check" value={percent(checked)} color={C.violet} />
          <Readout label="right in the end" value={percent(accuracy)} color={C.aqua} />
        </>
      }
    >
      <Plane x={[0.4, 1.04]} y={[-0.1, 1.06]} width={350} height={280} grid={false} axes={false}>
        <Segment from={[0.5, 0]} to={[1, 0]} color="var(--faint)" dashed={false} />
        <Segment from={[0.5, 0]} to={[0.5, 1]} color="var(--faint)" dashed={false} />
        <Segment from={[0.5, 0.5]} to={[1, 1]} color={C.muted} />
        <Path points={rows.map(({ stated, actual }) => [stated, actual])} color={C.blue} />
        {rows.map(({ stated, actual }) => (
          <Dot key={stated} at={[stated, actual]} color={stated < threshold ? C.violet : C.blue} r={7} />
        ))}
        <Segment from={[threshold, 0]} to={[threshold, 1.03]} color={C.ink} width={2} />
        <Label at={[0.75, -0.06]} color={C.muted} plain>
          how sure the AI says it is
        </Label>
        <Label at={[0.45, 1]} color={C.muted} plain>
          right
        </Label>
        <Label at={[0.45, 0.5]} color={C.muted}>
          50%
        </Label>
      </Plane>
    </Figure>
  )
}
