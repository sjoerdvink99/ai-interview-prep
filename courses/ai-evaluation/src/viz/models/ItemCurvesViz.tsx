import { useState } from 'react'
import { linspace, type Vec } from '@core/lib/math'
import { successProbability } from '../../lib/stats'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'

const percent = (value: number) => `${Math.round(value * 100)}%`
const [WEAK, STRONG] = [-2, 2]

export function ItemCurvesViz() {
  const [difficulty, setDifficulty] = useState(0)
  const [discrimination, setDiscrimination] = useState(1)
  const [guessing, setGuessing] = useState(0)
  const chance = (ability: number) => successProbability(ability, { difficulty, discrimination, guessing })
  const curve = linspace(-4, 4, 161)
  return (
    <Figure
      caption="The blue curve is the question you control. The dashed curve is a Rasch question with the same difficulty. The dots are a weak model with ability −2 and a strong model with ability 2."
      controls={
        <>
          <Slider label="Difficulty" value={difficulty} onChange={setDifficulty} min={-3} max={3} step={0.5} />
          <Slider label="Discrimination" value={discrimination} onChange={setDiscrimination} min={0.1} max={3} step={0.1} color={C.blue} />
          <Slider label="Guessing" value={guessing} onChange={setGuessing} min={0} max={0.5} step={0.05} digits={2} color={C.amber} />
          <Divider />
          <Readout label="Weak model answers right" value={percent(chance(WEAK))} color={C.orange} />
          <Readout label="Strong model answers right" value={percent(chance(STRONG))} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={{ range: [-4, 4], ticks: [-4, -2, 0, 2, 4], label: 'Ability' }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Chance of a right answer', format: percent }}
      >
        {guessing > 0 && <Segment from={[-4, guessing]} to={[4, guessing]} color={C.amber} />}
        <Path points={curve.map((x): Vec => [x, successProbability(x, { difficulty })])} color={C.muted} width={1.5} dashed />
        <Path points={curve.map((x): Vec => [x, chance(x)])} color={C.blue} />
        <Dot at={[WEAK, chance(WEAK)]} color={C.orange} r={6} />
        <Dot at={[STRONG, chance(STRONG)]} color={C.aqua} r={6} />
      </Chart>
    </Figure>
  )
}
