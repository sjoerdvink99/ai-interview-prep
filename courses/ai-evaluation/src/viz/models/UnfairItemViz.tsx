import { useState } from 'react'
import { linspace, type Vec } from '@core/lib/math'
import { sigmoid } from '../../lib/stats'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Path } from '@core/viz/Plane'
import { compareGroups } from './simulations'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function UnfairItemViz() {
  const [gap, setGap] = useState(1)
  const [bias, setBias] = useState(0)
  const { rateA, rateB, oddsRatio } = compareGroups(gap, bias)
  const curve = (shift: number) => linspace(-4, 4, 121).map((x): Vec => [x, sigmoid(x - shift)])
  return (
    <Figure
      caption="One question and two invented groups of models. Each curve gives the chance of a right answer at every ability. If the curves differ, the question is unfair. The odds ratio compares models of equal ability."
      controls={
        <>
          <Slider label="Group B is weaker by" value={gap} onChange={setGap} min={-2} max={2} step={0.5} />
          <Slider label="Extra difficulty for group B" value={bias} onChange={setBias} min={0} max={2} step={0.5} color={C.orange} />
          <Divider />
          <Readout label="Group A answers right" value={percent(rateA)} color={C.blue} />
          <Readout label="Group B answers right" value={percent(rateB)} color={C.orange} />
          <Readout label="Odds ratio at equal ability" value={oddsRatio.toFixed(2)} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={{ range: [-4, 4], ticks: [-4, -2, 0, 2, 4], label: 'Ability' }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Chance of a right answer', format: percent }}
      >
        <Path points={curve(0)} color={C.blue} width={4} />
        <Path points={curve(bias)} color={C.orange} dashed={bias === 0} />
      </Chart>
    </Figure>
  )
}
