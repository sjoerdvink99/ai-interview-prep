import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { afterCorrection } from '../../lib/answers'

export function SecondLookViz() {
  const [start, setStart] = useState(76)
  const [broken, setBroken] = useState(12)
  const [fixed, setFixed] = useState(20)
  const after = 100 * afterCorrection(start / 100, broken / 100, fixed / 100)
  const better = after >= start
  return (
    <Figure
      caption="100 answers before and after a second look. The two rates are invented, so that you can see how they work together."
      controls={
        <>
          <Slider label="right at first" value={start} onChange={setStart} min={5} max={95} step={1} digits={0} color={C.blue} />
          <Slider
            label="% of right answers it breaks"
            value={broken}
            onChange={setBroken}
            min={0}
            max={40}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Slider
            label="% of wrong answers it fixes"
            value={fixed}
            onChange={setFixed}
            min={0}
            max={100}
            step={1}
            digits={0}
            color={C.aqua}
          />
          <Divider />
          <Readout label="broken" value={((start * broken) / 100).toFixed(1)} color={C.rose} />
          <Readout label="fixed" value={(((100 - start) * fixed) / 100).toFixed(1)} color={C.aqua} />
        </>
      }
    >
      <Bars
        values={[start, after]}
        labels={['first answer', 'after a second look']}
        domain={[0, 100]}
        digits={1}
        width={360}
        color={(i) => (i === 0 ? C.blue : better ? C.aqua : C.rose)}
      />
    </Figure>
  )
}
