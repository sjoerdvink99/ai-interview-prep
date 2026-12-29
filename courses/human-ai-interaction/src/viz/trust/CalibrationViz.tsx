import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Figure, Readout } from '@core/viz/Figure'
import { clamp, type Vec } from '@core/lib/math'
import { C, Handle, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { percent } from '../parts'

const MARGIN = 0.1

const STATES = {
  over: { title: 'Too much trust', text: 'You rely on the system more than it deserves. You will accept wrong answers.', color: C.rose },
  under: { title: 'Too little trust', text: 'The system is better than you think. You do work that it could do well.', color: C.amber },
  good: { title: 'Calibrated trust', text: 'Your trust matches what the system can do.', color: C.aqua },
}

const stateOf = ([ability, trust]: Vec) => (trust > ability + MARGIN ? 'over' : trust < ability - MARGIN ? 'under' : 'good')

export function CalibrationViz() {
  const [point, setPoint] = useState<Vec>([0.4, 0.8])
  const state = STATES[stateOf(point)]
  return (
    <Figure
      caption="Trust against ability, after Lee and See (2004). Up means more trust, and right means a better system. On the diagonal the two match. The width of the green band is our choice."
      controls={
        <>
          <Detail title={state.title} text={state.text} />
          <Readout label="what it can do" value={percent(point[0])} />
          <Readout label="how much you trust it" value={percent(point[1])} color={state.color} />
        </>
      }
    >
      <Plane x={[-0.09, 1.04]} y={[-0.13, 1.04]} width={340} grid={false} axes={false}>
        <Path
          points={[
            [0, 0],
            [0, 1],
            [1, 1],
          ]}
          color="none"
          fill={C.rose}
          fillOpacity={0.14}
          closed
        />
        <Path
          points={[
            [0, 0],
            [1, 0],
            [1, 1],
          ]}
          color="none"
          fill={C.amber}
          fillOpacity={0.16}
          closed
        />
        <Path
          points={[
            [0, 0],
            [0, MARGIN],
            [1 - MARGIN, 1],
            [1, 1],
            [1, 1 - MARGIN],
            [MARGIN, 0],
          ]}
          color="none"
          fill={C.aqua}
          fillOpacity={0.4}
          closed
        />
        <Segment from={[0, 0]} to={[1, 0]} color="var(--faint)" dashed={false} />
        <Segment from={[0, 0]} to={[0, 1]} color="var(--faint)" dashed={false} />
        <Label at={[0.24, 0.9]} color={C.rose} plain>
          too much trust
        </Label>
        <Label at={[0.76, 0.1]} color={C.amber} plain>
          too little trust
        </Label>
        <Label at={[0.5, -0.09]} color={C.muted} plain>
          what the system can do
        </Label>
        <Handle at={point} onChange={([x, y]) => setPoint([clamp(x, 0, 1), clamp(y, 0, 1)])} color={C.ink} />
      </Plane>
    </Figure>
  )
}
