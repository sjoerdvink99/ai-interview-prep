import { useState } from 'react'
import type { Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path } from '@core/viz/Plane'
import { HONEST_SKILL, LEAKY_SKILL, leakedScore } from './logic'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function ContaminationViz() {
  const [leaked, setLeaked] = useState(0)
  const score = leakedScore(LEAKY_SKILL, leaked)
  const line = [0, 1].map((x): Vec => [x, leakedScore(LEAKY_SKILL, x)])
  const winner = Math.abs(score - HONEST_SKILL) < 0.001 ? 'Tie' : score > HONEST_SKILL ? 'B' : 'A'
  return (
    <Figure
      caption="Two invented models. Model A never saw the test. Model B saw some questions with their answers and gets all of those right. On questions neither has seen, A solves 70% and B solves 60%."
      controls={
        <>
          <Slider
            label="Share of questions B has seen"
            value={leaked * 100}
            onChange={(v) => setLeaked(v / 100)}
            min={0}
            max={100}
            step={5}
            digits={0}
          />
          <Divider />
          <Readout label="A on this test" value={percent(HONEST_SKILL)} color={C.blue} />
          <Readout label="B on this test" value={percent(score)} color={C.orange} />
          <Readout label="Winner on this test" value={winner} />
          <Divider />
          <Readout label="B on new questions" value={percent(LEAKY_SKILL)} color={C.orange} />
          <Readout label="B's drop" value={`${Math.round((score - LEAKY_SKILL) * 100)} points`} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Share of test questions B has seen', format: percent }}
        y={{ range: [0.4, 1], ticks: [0.4, 0.6, 0.8, 1], label: 'Score', format: percent }}
      >
        <Path
          points={[
            [0, HONEST_SKILL],
            [1, HONEST_SKILL],
          ]}
          color={C.blue}
        />
        <Path points={line} color={C.orange} />
        <Path
          points={[
            [0, LEAKY_SKILL],
            [1, LEAKY_SKILL],
          ]}
          color={C.orange}
          width={1.5}
          dashed
        />
        <Label at={[0.86, HONEST_SKILL]} dy={-8} color={C.blue}>
          Model A
        </Label>
        <Label at={[0.62, leakedScore(LEAKY_SKILL, 0.62)]} dy={-14} anchor="end" color={C.orange}>
          Model B
        </Label>
        <Label at={[0.98, LEAKY_SKILL]} dy={18} anchor="end" color={C.orange} plain>
          B on new questions
        </Label>
        <Dot at={[leaked, score]} color={C.orange} r={7} />
      </Chart>
    </Figure>
  )
}
