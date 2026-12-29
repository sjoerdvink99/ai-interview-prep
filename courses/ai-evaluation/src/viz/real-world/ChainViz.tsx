import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { chainSuccess } from './simulate'

export function ChainViz() {
  const [told, setTold] = useState(70)
  const [model, setModel] = useState(95)
  const [used, setUsed] = useState(60)
  const helped = chainSuccess(told, model, used)
  return (
    <Figure
      caption="An invented health assistant. Help reaches the person only if all three steps go right. The figure assumes the steps fail independently of each other, so it multiplies them."
      controls={
        <>
          <Slider
            label="Person gives the key details"
            value={told}
            onChange={setTold}
            min={0}
            max={100}
            step={5}
            digits={0}
            color={C.violet}
          />
          <Slider label="Model answers correctly" value={model} onChange={setModel} min={0} max={100} step={5} digits={0} color={C.blue} />
          <Slider
            label="Person uses the answer well"
            value={used}
            onChange={setUsed}
            min={0}
            max={100}
            step={5}
            digits={0}
            color={C.rose}
          />
          <Divider />
          <Readout label="Benchmark score" value={`${model}%`} color={C.blue} />
          <Readout label="People helped" value={`${Math.round(helped)}%`} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="Share of cases that go right (%)"
          values={[told, model, used, helped]}
          labels={['Details given', 'Model right', 'Answer used', 'Person helped']}
          domain={[0, 100]}
          digits={0}
          height={260}
          color={(i) => [C.violet, C.blue, C.rose, C.aqua][i]}
        />
      </div>
    </Figure>
  )
}
