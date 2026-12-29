import { useState } from 'react'
import { linspace, type Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'
import { power, questionsNeeded } from './model'

export function PowerViz() {
  const [gap, setGap] = useState(3)
  const [disagree, setDisagree] = useState(12)
  const [questions, setQuestions] = useState(300)
  const chance = (n: number) => 100 * power(gap / 100, disagree / 100, n)
  const curve = linspace(20, 3000, 120).map((n): Vec => [n, chance(n)])
  return (
    <Figure
      caption="The curve shows how often a test would find a real difference between two models. The dashed line marks 80%, the usual goal. Both models answer the same questions once."
      controls={
        <>
          <Slider label="Real gap (points)" value={gap} onChange={setGap} min={1} max={8} step={1} digits={0} />
          <Slider label="Questions where they differ (%)" value={disagree} onChange={setDisagree} min={8} max={40} step={1} digits={0} />
          <Slider label="Questions in the test" value={questions} onChange={setQuestions} min={100} max={3000} step={100} digits={0} />
          <Divider />
          <Readout label="Chance to find the gap" value={`${Math.round(chance(questions))}%`} color={C.blue} />
          <Readout label="Questions for 80%" value={questionsNeeded(gap / 100, disagree / 100).toLocaleString('en-US')} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 3000], ticks: [0, 1000, 2000, 3000], label: 'Questions in the test' }}
        y={{ range: [0, 100], ticks: [0, 20, 40, 60, 80, 100], label: 'Chance to find the gap (%)' }}
      >
        <Segment from={[0, 80]} to={[3000, 80]} color={C.aqua} />
        <Path points={curve} color={C.blue} />
        <Dot at={[questions, chance(questions)]} color={C.blue} r={7} />
      </Chart>
    </Figure>
  )
}
