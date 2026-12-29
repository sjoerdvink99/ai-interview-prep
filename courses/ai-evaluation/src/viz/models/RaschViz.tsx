import { useState } from 'react'
import { linspace, type Vec } from '@core/lib/math'
import { sigmoid } from '../../lib/stats'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function RaschViz() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(0)
  const [difficulty, setDifficulty] = useState(0)
  const [pa, pb] = [sigmoid(a - difficulty), sigmoid(b - difficulty)]
  return (
    <Figure
      caption="One question and two models under the Rasch model. The curve gives the chance of a right answer at every ability. The dashed line marks the difficulty, where the chance is exactly 50%."
      controls={
        <>
          <Slider label="Ability of model A" value={a} onChange={setA} min={-3} max={3} step={0.5} color={C.blue} />
          <Slider label="Ability of model B" value={b} onChange={setB} min={-3} max={3} step={0.5} color={C.orange} />
          <Slider label="Difficulty of the question" value={difficulty} onChange={setDifficulty} min={-3} max={3} step={0.5} />
          <Divider />
          <Readout label="A answers right" value={percent(pa)} color={C.blue} />
          <Readout label="B answers right" value={percent(pb)} color={C.orange} />
          <Readout label="Gap in points" value={Math.round((pa - pb) * 100)} />
          <Readout label="Odds of A divided by odds of B" value={Math.exp(a - b).toFixed(2)} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={{ range: [-4, 4], ticks: [-4, -2, 0, 2, 4], label: 'Ability' }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Chance of a right answer', format: percent }}
      >
        <Segment from={[difficulty, 0]} to={[difficulty, 0.5]} />
        <Path points={linspace(-4, 4, 121).map((x): Vec => [x, sigmoid(x - difficulty)])} color={C.muted} />
        <Dot at={[a, pa]} color={C.blue} r={6} label="A" />
        <Dot at={[b, pb]} color={C.orange} r={6} label="B" />
      </Chart>
    </Figure>
  )
}
