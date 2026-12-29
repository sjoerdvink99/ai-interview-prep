import { useMemo, useState } from 'react'
import { Chart } from '../Chart'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Label, Segment } from '@core/viz/Plane'
import { clamp, range } from '@core/lib/math'
import { sampleScores, TRUE_SCORE, type Method } from './logic'

const BIN = 0.02
const BINS = range(30).map((i) => 0.4 + i * BIN)

export function SamplingViz() {
  const [method, setMethod] = useState<Method>('convenient')
  const [n, setN] = useState(60)
  const { scores, average, spread } = useMemo(() => sampleScores(method, n), [method, n])
  const counts = BINS.map(() => 0)
  scores.forEach((score) => counts[clamp(Math.floor((score - 0.4 + 1e-9) / BIN), 0, BINS.length - 1)]++)
  return (
    <Figure
      caption="We build the same test 200 times and plot all 200 scores. The model never changes. The dashed line is its score on every question that real users ask. The model and the questions are invented."
      controls={
        <>
          <ControlLabel>Where do questions come from?</ControlLabel>
          <Segmented
            options={[
              { value: 'convenient', label: 'Online quizzes' },
              { value: 'random', label: 'Random users' },
              { value: 'balanced', label: 'Fixed mix' },
            ]}
            value={method}
            onChange={setMethod}
          />
          <Slider label="Questions in the test" value={n} onChange={setN} min={20} max={600} step={20} digits={0} />
          <Divider />
          <Readout label="True score" value={`${(TRUE_SCORE * 100).toFixed(1)}%`} color={C.aqua} />
          <Readout label="Average test score" value={`${(average * 100).toFixed(1)}%`} color={C.blue} />
          <Readout label="Typical spread" value={`± ${(spread * 100).toFixed(1)} points`} />
        </>
      }
    >
      <Chart
        x={{ range: [0.4, 1], ticks: [0.4, 0.6, 0.8, 1], label: 'Test score', format: (v) => `${Math.round(v * 100)}%` }}
        y={{ range: [0, 140], ticks: [0, 35, 70, 105, 140], label: 'Number of tests' }}
      >
        {BINS.map((low, i) =>
          counts[i] ? (
            <Segment key={low} from={[low + BIN / 2, 0]} to={[low + BIN / 2, counts[i]]} color={C.blue} width={11} dashed={false} />
          ) : null,
        )}
        <Segment from={[TRUE_SCORE, 0]} to={[TRUE_SCORE, 130]} color={C.aqua} width={2.5} />
        <Label at={[TRUE_SCORE, 130]} dy={-7} color={C.aqua}>
          true score
        </Label>
      </Chart>
    </Figure>
  )
}
