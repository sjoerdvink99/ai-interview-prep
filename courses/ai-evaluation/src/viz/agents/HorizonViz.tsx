import { useState } from 'react'
import { linspace, type Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'
import { duration, horizonAt, horizonSuccess } from './models'

const [LOW, HIGH] = [-7, 6]
const TICKS = [1 / 60, 4 / 60, 15 / 60, 1, 4, 16, 64]

export function HorizonViz() {
  const [horizon, setHorizon] = useState(4)
  const [slope, setSlope] = useState(0.6)
  const [rate, setRate] = useState(0.8)
  const target = horizonAt(rate, horizon, slope)
  const at = Math.log2(target)
  const inView = at >= LOW && at <= HIGH
  return (
    <Figure
      caption="An invented agent. Each step to the right on the axis makes the task four times longer. The blue dot is the 50% time horizon. The orange dot is the task length at the success rate you need."
      controls={
        <>
          <Slider label="50% time horizon in hours" value={horizon} onChange={setHorizon} min={0.5} max={16} step={0.5} />
          <Slider label="Steepness of the curve" value={slope} onChange={setSlope} min={0.3} max={1.5} step={0.1} />
          <Slider label="Success rate you need" value={rate} onChange={setRate} min={0.5} max={0.98} step={0.01} digits={2} />
          <Divider />
          <Readout label="50% time horizon" value={duration(horizon)} color={C.blue} />
          <Readout label={`${Math.round(rate * 100)}% time horizon`} value={duration(target)} color={C.orange} />
        </>
      }
    >
      <Chart
        x={{
          range: [LOW, HIGH],
          ticks: TICKS.map(Math.log2),
          label: 'Time the task takes a skilled person',
          format: (v) => duration(2 ** v),
        }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Chance of success', format: (v) => `${v * 100}%` }}
      >
        <Path points={linspace(LOW, HIGH, 90).map((x): Vec => [x, horizonSuccess(2 ** x, horizon, slope)])} color={C.ink} width={2.5} />
        <Segment from={[Math.log2(horizon), 0]} to={[Math.log2(horizon), 0.5]} color={C.blue} />
        <Dot at={[Math.log2(horizon), 0.5]} color={C.blue} r={5} />
        {inView && <Segment from={[at, 0]} to={[at, rate]} color={C.orange} />}
        {inView && <Dot at={[at, rate]} color={C.orange} r={5} />}
      </Chart>
    </Figure>
  )
}
