import { useState } from 'react'
import { range, type Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'
import { repeatedRuns, type Mix } from './models'

const RUN_PRICE = 0.2
const percent = (value: number) => `${Math.round(value * 100)}%`

export function RepeatViz() {
  const [average, setAverage] = useState(0.6)
  const [k, setK] = useState(4)
  const [mix, setMix] = useState<Mix>('same')
  const curves = range(8).map((i) => ({ k: i + 1, ...repeatedRuns(average, i + 1, mix) }))
  const now = curves[k - 1]
  return (
    <Figure
      caption="Invented tasks. In the mixed set the agent passes easy tasks 95% of the time and hard tasks 10% of the time. The average for one run is the same in both sets. Each run costs $0.20."
      controls={
        <>
          <ControlLabel>Tasks</ControlLabel>
          <Segmented
            options={[
              { value: 'same', label: 'All alike' },
              { value: 'mixed', label: 'Easy and hard' },
            ]}
            value={mix}
            onChange={setMix}
          />
          <Slider label="Average success of one run" value={average} onChange={setAverage} min={0.3} max={0.9} step={0.05} digits={2} />
          <Slider label="Runs per task" value={k} onChange={setK} min={1} max={8} step={1} digits={0} />
          <Divider />
          <Readout label="At least one run passes" value={percent(now.any)} color={C.aqua} />
          <Readout label="Every run passes" value={percent(now.all)} color={C.orange} />
          <Readout label="Cost per task" value={`$${(k * RUN_PRICE).toFixed(2)}`} />
        </>
      }
    >
      <Chart
        x={{ range: [1, 8], ticks: range(8).map((i) => i + 1), label: 'Runs per task' }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Share of tasks', format: percent }}
      >
        <Segment from={[k, 0]} to={[k, 1]} color={C.faint} />
        <Path points={curves.map((c): Vec => [c.k, c.any])} color={C.aqua} width={2.5} />
        <Path points={curves.map((c): Vec => [c.k, c.all])} color={C.orange} width={2.5} />
        <Dot at={[k, now.any]} color={C.aqua} r={5} />
        <Dot at={[k, now.all]} color={C.orange} r={5} />
      </Chart>
    </Figure>
  )
}
