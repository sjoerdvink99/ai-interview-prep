import { useMemo, useState } from 'react'
import type { Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Path, Segment } from '@core/viz/Plane'
import { MAX_QUESTIONS, questionsNeeded, runTest, type TestStep } from './simulations'

type View = 'error' | 'estimate'

const TARGET = 0.3
const AXES: Record<View, { range: [number, number]; ticks: number[]; label: string }> = {
  error: { range: [0, 1], ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], label: 'Standard error' },
  estimate: { range: [-4, 4], ticks: [-4, -2, 0, 2, 4], label: 'Estimated ability' },
}

export function AdaptiveViz() {
  const [ability, setAbility] = useState(0)
  const [view, setView] = useState<View>('error')
  const [adaptive, random] = useMemo(() => [runTest(ability, true), runTest(ability, false)], [ability])
  const points = (steps: TestStep[]) => steps.map((step, k): Vec => [k + 1, step[view]])
  const goal = view === 'error' ? TARGET : ability
  const needed = (steps: TestStep[]) => questionsNeeded(steps, TARGET) ?? `Over ${MAX_QUESTIONS}`
  return (
    <Figure
      caption="One simulated model takes two tests from the same bank of 200 invented questions. The adaptive test always picks the question closest to its current estimate. The dashed line is the target error of 0.3, or the true ability in the second view."
      controls={
        <>
          <Slider label="True ability" value={ability} onChange={setAbility} min={-2.5} max={2.5} step={0.5} />
          <ControlLabel>Show</ControlLabel>
          <Segmented
            options={[
              { value: 'error', label: 'Error' },
              { value: 'estimate', label: 'Estimate' },
            ]}
            value={view}
            onChange={setView}
          />
          <Divider />
          <ControlLabel>Questions until the error is 0.3</ControlLabel>
          <Readout label="Adaptive" value={needed(adaptive)} color={C.blue} />
          <Readout label="Random" value={needed(random)} color={C.orange} />
        </>
      }
    >
      <Chart x={{ range: [0, MAX_QUESTIONS], ticks: [0, 20, 40, 60, 80, 100], label: 'Questions asked' }} y={AXES[view]}>
        <Segment from={[0, goal]} to={[MAX_QUESTIONS, goal]} />
        <Path points={points(random)} color={C.orange} />
        <Path points={points(adaptive)} color={C.blue} />
      </Chart>
    </Figure>
  )
}
