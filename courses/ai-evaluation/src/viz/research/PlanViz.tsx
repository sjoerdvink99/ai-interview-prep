import { useState } from 'react'
import type { Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path } from '@core/viz/Plane'
import { bestRuns, planEval, RUN_OPTIONS } from './plan'

export function PlanViz() {
  const [budget, setBudget] = useState(5000)
  const [writingCost, setWritingCost] = useState(20)
  const [runs, setRuns] = useState(1)
  const { questions, smallest } = planEval(budget, writingCost, runs)
  const best = bestRuns(budget, writingCost)
  const pointAt = (count: number): Vec => [count, planEval(budget, writingCost, count).smallest]
  return (
    <Figure
      caption="You compare two models on the same questions. Each run of a model on a question costs $1. The curve shows the smallest real difference you would detect 80% of the time. Lower is better. The spread between questions and between runs is set to example values from Miller (2024)."
      controls={
        <>
          <Slider label="Budget in dollars" value={budget} onChange={setBudget} min={1000} max={20000} step={500} digits={0} />
          <Slider label="Cost to write one question" value={writingCost} onChange={setWritingCost} min={0} max={60} step={5} digits={0} />
          <Slider label="Runs per question" value={runs} onChange={setRuns} min={1} max={16} step={1} digits={0} color={C.blue} />
          <Divider />
          <Readout label="Questions you can afford" value={questions} />
          <Readout label="Smallest difference" value={`${smallest.toFixed(1)} points`} color={C.blue} />
          <Readout label="Best number of runs" value={best} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={{ range: [1, 16], ticks: [1, 4, 8, 12, 16], label: 'Runs per question, for each model' }}
        y={{ range: [0, 50], ticks: [0, 10, 20, 30, 40, 50], label: 'Smallest difference you can detect (points)' }}
      >
        <Path points={RUN_OPTIONS.map(pointAt)} color={C.faint} />
        <Dot at={pointAt(best)} color={C.aqua} r={7} />
        <Dot at={pointAt(runs)} color={C.blue} r={6} />
      </Chart>
    </Figure>
  )
}
