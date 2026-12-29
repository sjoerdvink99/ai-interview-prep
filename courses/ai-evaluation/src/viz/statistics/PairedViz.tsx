import { useState } from 'react'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Segment } from '@core/viz/Plane'
import { compareModels } from './model'

export function PairedViz() {
  const [gap, setGap] = useState(4)
  const [questions, setQuestions] = useState(500)
  const [similarity, setSimilarity] = useState(0.6)
  const result = compareModels(0.8, 0.8 + gap / 100, questions, similarity)
  const rows = [
    { name: 'Compare two totals', error: result.separate, y: 2 },
    { name: 'Compare question by question', error: result.paired, y: 1 },
  ].map((row) => ({ ...row, low: gap - 196 * row.error, high: gap + 196 * row.error }))
  return (
    <Figure
      caption="Invented models A and B answer the same questions. A scores 80%. Both lines show the 95% interval for how much better B is. A green line stays clear of zero, so B is better by more than chance would explain."
      controls={
        <>
          <Slider label="B scores higher by (points)" value={gap} onChange={setGap} min={0} max={8} step={1} digits={0} />
          <Slider label="Questions" value={questions} onChange={setQuestions} min={100} max={2000} step={100} digits={0} />
          <Slider label="How alike their mistakes are" value={similarity} onChange={setSimilarity} min={0} max={0.7} step={0.1} />
          <Divider />
          <Readout label="Only A right" value={result.onlyA} color={C.orange} />
          <Readout label="Only B right" value={result.onlyB} color={C.aqua} />
          {rows.map((row) => (
            <Readout
              key={row.name}
              label={row.y === 2 ? 'From totals' : 'Question by question'}
              value={`${row.low.toFixed(1)} to ${row.high.toFixed(1)}`}
            />
          ))}
        </>
      }
    >
      <Chart
        x={{ range: [-10, 20], ticks: [-10, -5, 0, 5, 10, 15, 20], label: 'How much better B is (points)' }}
        y={{ range: [0.3, 2.8], ticks: [], label: '' }}
        height={250}
      >
        <Segment from={[0, 0.3]} to={[0, 2.8]} color={C.ink} />
        {rows.map(({ name, y, low, high }) => {
          const color = low > 0 ? C.aqua : C.muted
          return (
            <g key={name}>
              <Segment from={[Math.max(-10, low), y]} to={[Math.min(20, high), y]} color={color} width={6} dashed={false} />
              <Dot at={[gap, y]} color={color} r={7} />
              <Label at={[5, y]} dy={-18} plain>
                {name}
              </Label>
            </g>
          )
        })}
      </Chart>
    </Figure>
  )
}
