import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { judgeWinRates } from './model'

export function JudgeBiasViz() {
  const [truth, setTruth] = useState(50)
  const [position, setPosition] = useState(0.8)
  const [length, setLength] = useState(0)
  const { first, second, swapped } = judgeWinRates(truth / 100, position, length)
  return (
    <Figure
      caption="An invented judge compares answers from models A and B. Model A writes longer answers. The bars show how often the judge picks A. The first bar is what careful people would say."
      controls={
        <>
          <Slider label="A is really better (% of pairs)" value={truth} onChange={setTruth} min={30} max={70} step={5} digits={0} />
          <Slider label="Pull toward the first answer" value={position} onChange={setPosition} min={0} max={1.6} step={0.2} />
          <Slider label="Pull toward the longer answer" value={length} onChange={setLength} min={0} max={1.6} step={0.2} />
          <Divider />
          <Readout label="Error after swapping" value={`${(100 * swapped - truth).toFixed(0)} points`} color={C.orange} />
        </>
      }
    >
      <Bars
        title="How often A wins (%)"
        values={[truth, 100 * first, 100 * second, 100 * swapped]}
        labels={['Truth', 'A shown first', 'A shown second', 'Average']}
        domain={[0, 100]}
        digits={0}
        height={280}
        color={(i) => [C.aqua, C.faint, C.faint, C.blue][i]}
      />
    </Figure>
  )
}
