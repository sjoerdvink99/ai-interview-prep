import { useState } from 'react'
import type { Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'
import { forecast, pastModels } from './models'

const TICKS = [0, 25, 50, 75, 100]
const ENDS = [30, 95]

export function PredictViz() {
  const [similarity, setSimilarity] = useState(0.9)
  const [score, setScore] = useState(75)
  const { center, margin, low, high } = forecast(score, similarity)
  const edges = ENDS.map((x) => ({ x, ...forecast(x, similarity) }))
  const line = edges.map((edge): Vec => [edge.x, edge.center])
  return (
    <Figure
      caption="Thirty invented older models, one dot each. All of them took both tests. The orange dot is a new model that took only the known test. The vertical line is the range that should hold its score on the new task 95% of the time."
      controls={
        <>
          <Slider
            label="Correlation of the two tests"
            value={similarity}
            onChange={setSimilarity}
            min={0}
            max={0.99}
            step={0.01}
            digits={2}
          />
          <Slider label="New model on the known test" value={score} onChange={setScore} min={35} max={90} step={1} digits={0} />
          <Divider />
          <Readout label="Prediction for the new task" value={Math.round(center)} color={C.orange} />
          <Readout label="Margin" value={`± ${Math.round(margin)}`} />
          <Readout label="Likely range" value={`${Math.round(low)} to ${Math.round(high)}`} />
        </>
      }
    >
      <Chart
        x={{ range: [25, 100], ticks: TICKS.slice(1), label: 'Score on the known test' }}
        y={{ range: [0, 100], ticks: TICKS, label: 'Score on the new task' }}
      >
        <Path points={line} color={C.muted} width={1.5} dashed />
        {pastModels(similarity).map((point, i) => (
          <Dot key={i} at={point} color={C.blue} r={3.5} opacity={0.65} />
        ))}
        <Segment from={[score, low]} to={[score, high]} color={C.orange} width={3} dashed={false} />
        <Dot at={[score, center]} color={C.orange} r={6} />
      </Chart>
    </Figure>
  )
}
