import { useMemo, useState } from 'react'
import { range, seeded } from '@core/lib/math'
import { Chart } from '../Chart'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Segment } from '@core/viz/Plane'
import { runStudy, studyEffect } from './simulate'

const signed = (value: number) => `${Math.round(value) > 0 ? '+' : ''}${Math.round(value) || 0}%`

const random = seeded(4)
const JITTER = range(400).map(() => random() - 0.5)

export function TrialViz() {
  const [assignment, setAssignment] = useState<'choice' | 'coin'>('choice')
  const [count, setCount] = useState(200)
  const [run, setRun] = useState(1)
  const tasks = useMemo(() => runStudy(count, assignment === 'coin', run), [assignment, count, run])
  const { effect, low, high } = studyEffect(tasks)
  const typical = (withAi: boolean) => {
    const sorted = tasks
      .filter((task) => task.withAi === withAi)
      .map((task) => task.minutes)
      .sort((a, b) => a - b)
    return sorted[Math.floor(sorted.length / 2)]
  }
  return (
    <Figure
      caption="Simulated work, one dot per task. In this simulation AI always makes a task take 10% longer. When people choose for themselves, they tend to use AI on easy tasks. The thick lines mark the middle task in each group."
      controls={
        <>
          <ControlLabel>Who decides when AI is used?</ControlLabel>
          <Segmented
            options={[
              { value: 'choice', label: 'The person' },
              { value: 'coin', label: 'A coin flip' },
            ]}
            value={assignment}
            onChange={setAssignment}
          />
          <Slider label="Number of tasks" value={count} onChange={setCount} min={40} max={400} step={20} digits={0} />
          <button className="chip" onClick={() => setRun(run + 1)}>
            Run the study again
          </button>
          <Divider />
          <Readout label="True effect" value="+10%" color={C.muted} />
          <Readout label="Measured effect" value={signed(effect)} color={C.blue} />
          <Readout label="95% interval" value={`${signed(low)} to ${signed(high)}`} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 2], ticks: [], label: '' }}
        y={{ range: [0, 240], ticks: [0, 60, 120, 180, 240], label: 'Minutes per task' }}
        height={360}
      >
        {tasks.map((task, i) => (
          <Dot
            key={i}
            at={[(task.withAi ? 1.5 : 0.5) + JITTER[i] * 0.6, Math.min(task.minutes, 240)]}
            color={task.withAi ? C.blue : C.violet}
            r={3.5}
            opacity={0.55}
          />
        ))}
        {[false, true].map((withAi) => {
          const x = withAi ? 1.5 : 0.5
          return (
            <g key={String(withAi)}>
              <Segment from={[x - 0.38, typical(withAi)]} to={[x + 0.38, typical(withAi)]} color={C.ink} width={3} dashed={false} />
              <Label at={[x, 0]} dy={20} color={withAi ? C.blue : C.violet}>
                {withAi ? 'With AI' : 'Without AI'}
              </Label>
            </g>
          )
        })}
      </Chart>
    </Figure>
  )
}
