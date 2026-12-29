import { useMemo, useState } from 'react'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Path } from '@core/viz/Plane'
import { fitLaw } from './simulations'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function ScalingLawViz() {
  const [used, setUsed] = useState(6)
  const [bends, setBends] = useState(false)
  const { points, line, expected, actual } = useMemo(() => fitLaw(used, bends), [used, bends])
  return (
    <Figure
      caption="Eleven invented models answer 60 questions whose difficulties are already known. Each dot is an ability estimated from those answers. The line is fitted to the blue dots only and then extended to the largest model."
      controls={
        <>
          <Slider label="Small models used" value={used} onChange={setUsed} min={4} max={9} step={1} digits={0} color={C.blue} />
          <Toggle label="Progress stops at 23" checked={bends} onChange={setBends} />
          <Divider />
          <Readout label="Predicted score, largest model" value={percent(expected)} color={C.aqua} />
          <Readout label="Real score, largest model" value={percent(actual)} color={C.orange} />
        </>
      }
    >
      <Chart
        x={{ range: [19.5, 25.5], ticks: [20, 21, 22, 23, 24, 25], label: 'Training compute (power of 10)' }}
        y={{ range: [-4, 4], ticks: [-4, -2, 0, 2, 4], label: 'Estimated ability' }}
      >
        <Path
          points={[
            [20, line(20)],
            [25, line(25)],
          ]}
          color={C.aqua}
          dashed
        />
        {points.map((point) => (
          <Dot key={point.compute} at={[point.compute, point.ability]} color={point.used ? C.blue : C.orange} r={5.5} />
        ))}
      </Chart>
    </Figure>
  )
}
