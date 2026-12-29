import { useState } from 'react'
import { mean } from '../../lib/stats'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Segment } from '@core/viz/Plane'
import { FORMATS } from './logic'

export function PromptViz() {
  const [index, setIndex] = useState(0)
  const [all, setAll] = useState(false)
  const current = FORMATS[index]
  const scores = { a: FORMATS.map((format) => format.a), b: FORMATS.map((format) => format.b) }
  const spread = (values: number[]) => `${Math.min(...values)} to ${Math.max(...values)}`
  return (
    <Figure
      caption="Two invented models take the same test with ten prompt formats. The questions and their meaning stay the same. Only the layout of the prompt changes."
      controls={
        <>
          <Slider
            label="Prompt format"
            value={index + 1}
            onChange={(value) => setIndex(value - 1)}
            min={1}
            max={FORMATS.length}
            step={1}
            digits={0}
          />
          <p className="claim-text">
            <strong>Format</strong>
            {current.name}
          </p>
          <Toggle label="Show all ten formats" checked={all} onChange={setAll} />
          <Divider />
          <Readout label="Model A" value={`${current.a}%`} color={C.blue} />
          <Readout label="Model B" value={`${current.b}%`} color={C.orange} />
          <Readout label="Winner" value={current.a > current.b ? 'A' : 'B'} />
          {all && (
            <>
              <Divider />
              <Readout label="A, average" value={mean(scores.a).toFixed(1)} color={C.blue} />
              <Readout label="A, range" value={spread(scores.a)} />
              <Readout label="B, average" value={mean(scores.b).toFixed(1)} color={C.orange} />
              <Readout label="B, range" value={spread(scores.b)} />
              <Readout label="Formats where A wins" value={`${FORMATS.filter((f) => f.a > f.b).length} of 10`} />
            </>
          )}
        </>
      }
    >
      <Chart
        x={{ range: [0.5, 10.5], ticks: FORMATS.map((_, i) => i + 1), label: 'Prompt format' }}
        y={{ range: [50, 85], ticks: [50, 60, 70, 80], label: 'Score', format: (v) => `${v}%` }}
      >
        {FORMATS.map((format, i) =>
          all || i === index ? (
            <g key={format.name} opacity={i === index ? 1 : 0.45}>
              <Segment from={[i + 1, format.a]} to={[i + 1, format.b]} color={C.faint} dashed={false} />
              <Dot at={[i + 1, format.a]} color={C.blue} r={6.5} />
              <Dot at={[i + 1, format.b]} color={C.orange} r={6.5} />
            </g>
          ) : null,
        )}
      </Chart>
    </Figure>
  )
}
