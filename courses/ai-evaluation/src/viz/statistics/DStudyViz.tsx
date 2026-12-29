import { useState } from 'react'
import { range, type Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'
import { dStudy, SCENARIOS } from './model'

export function DStudyViz() {
  const [scenario, setScenario] = useState<keyof typeof SCENARIOS>('questions')
  const [questions, setQuestions] = useState(10)
  const [graders, setGraders] = useState(1)
  const at = (n: number, r: number) => dStudy(SCENARIOS[scenario], n, r)
  const current = at(questions, graders)
  return (
    <Figure
      caption="The curves show the reliability you would get from each design, computed from invented variance components. The bold curve uses your number of graders. The faint curves use one to five. The dashed line marks 0.90."
      controls={
        <>
          <ControlLabel>Where most of the noise comes from</ControlLabel>
          <Segmented
            options={[
              { value: 'questions', label: 'Questions' },
              { value: 'graders', label: 'Graders' },
            ]}
            value={scenario}
            onChange={setScenario}
          />
          <Slider label="Questions" value={questions} onChange={setQuestions} min={1} max={60} step={1} digits={0} />
          <Slider label="Graders" value={graders} onChange={setGraders} min={1} max={5} step={1} digits={0} />
          <Divider />
          <Readout label="Reliability G" value={current.g.toFixed(2)} color={C.blue} />
          <Readout label="Noise from questions" value={current.questions.toFixed(3)} />
          <Readout label="Noise from graders" value={current.graders.toFixed(3)} />
          <Readout label="Everything else" value={current.rest.toFixed(3)} />
          <Readout label="Gradings per model" value={questions * graders} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 60], ticks: [0, 20, 40, 60], label: 'Number of questions' }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Reliability G' }}
      >
        <Segment from={[0, 0.9]} to={[60, 0.9]} color={C.aqua} />
        {range(5).map((i) => (
          <Path
            key={i}
            points={range(60).map((n): Vec => [n + 1, at(n + 1, i + 1).g])}
            color={i + 1 === graders ? C.blue : C.faint}
            width={i + 1 === graders ? 3 : 1.5}
          />
        ))}
        <Dot at={[questions, current.g]} color={C.blue} r={7} />
      </Chart>
    </Figure>
  )
}
