import { useMemo, useState } from 'react'
import { proportionError } from '../../lib/stats'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { Chart } from '../Chart'
import { C, Dot, Segment } from '@core/viz/Plane'
import { repeatedTests } from './model'

export function ErrorBarViz() {
  const [accuracy, setAccuracy] = useState(80)
  const [questions, setQuestions] = useState(100)
  const [seed, setSeed] = useState(1)
  const tests = useMemo(() => repeatedTests(accuracy / 100, questions, seed), [accuracy, questions, seed])
  const margin = 196 * proportionError(accuracy / 100, questions)
  return (
    <Figure
      caption="One invented model takes 40 tests. Each test uses new random questions. A dot is the score on one test and the line is its 95% interval. The dashed line is the true accuracy, which you never see in real life. Orange intervals miss it."
      controls={
        <>
          <Slider label="True accuracy (%)" value={accuracy} onChange={setAccuracy} min={50} max={95} step={5} digits={0} />
          <Slider label="Questions per test" value={questions} onChange={setQuestions} min={50} max={2000} step={50} digits={0} />
          <button className="button" onClick={() => setSeed(seed + 1)}>
            Run 40 new tests
          </button>
          <Divider />
          <Readout label="Typical margin" value={`± ${margin.toFixed(1)} points`} color={C.blue} />
          <Readout
            label="Lowest and highest"
            value={`${Math.min(...tests.map((t) => t.score * 100)).toFixed(0)}% to ${Math.max(...tests.map((t) => t.score * 100)).toFixed(0)}%`}
          />
          <Readout label="Intervals that miss" value={`${tests.filter((test) => !test.hit).length} of 40`} color={C.orange} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 41], ticks: [1, 10, 20, 30, 40], label: 'Test' }}
        y={{ range: [30, 100], ticks: [40, 60, 80, 100], label: 'Score (%)' }}
      >
        <Segment from={[0, accuracy]} to={[41, accuracy]} color={C.ink} />
        {tests.map(({ score, low, high, hit }, i) => (
          <g key={i}>
            <Segment
              from={[i + 1, Math.max(30, low * 100)]}
              to={[i + 1, Math.min(100, high * 100)]}
              color={hit ? C.blue : C.orange}
              width={2}
              dashed={false}
            />
            <Dot at={[i + 1, score * 100]} color={hit ? C.blue : C.orange} r={3.5} />
          </g>
        ))}
      </Chart>
    </Figure>
  )
}
