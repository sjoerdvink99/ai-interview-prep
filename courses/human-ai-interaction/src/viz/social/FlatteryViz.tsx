import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'
import { flatteryOverRounds } from '../../lib/social'
import { percent } from '../parts'

const ROUNDS = 40
const START = 0.2

export function FlatteryViz() {
  const [preference, setPreference] = useState(0.5)
  const shares = flatteryOverRounds(START, preference, ROUNDS)
  const end = shares[ROUNDS]
  return (
    <Figure
      caption="A simple model of our own. In each round people compare two answers, and the kind that wins becomes more common. We start with 20% flattering answers."
      controls={
        <>
          <Slider
            label="how often flattery wins"
            value={preference}
            onChange={setPreference}
            min={0.4}
            max={0.7}
            step={0.01}
            digits={2}
            color={C.rose}
          />
          <Divider />
          <Readout label="flattering at the start" value={percent(START)} />
          <Readout label={`flattering after ${ROUNDS} rounds`} value={percent(end)} color={end > START ? C.rose : C.aqua} />
        </>
      }
    >
      <Plane x={[-7, 42]} y={[-0.15, 1.06]} width={350} height={260} grid={false} axes={false}>
        {[0, 0.5, 1].map((y) => (
          <g key={y}>
            <Segment from={[0, y]} to={[40, y]} color="var(--faint)" dashed={y > 0} />
            <Label at={[-4, y]} color={C.muted}>
              {percent(y)}
            </Label>
          </g>
        ))}
        <Path points={shares.map((share, i) => [i, share])} color={C.rose} />
        <Dot at={[ROUNDS, end]} color={C.rose} r={6} />
        <Label at={[20, -0.1]} color={C.muted} plain>
          rounds of feedback
        </Label>
      </Plane>
    </Figure>
  )
}
