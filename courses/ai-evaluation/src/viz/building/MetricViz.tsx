import { useState } from 'react'
import type { Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Path } from '@core/viz/Plane'
import { digitAccuracy, MODEL_STEPS, wholeAnswerAccuracy } from './logic'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function MetricViz() {
  const [digits, setDigits] = useState(10)
  const [step, setStep] = useState(5)
  const smooth = MODEL_STEPS.map((s): Vec => [s, digitAccuracy(s)])
  const strict = MODEL_STEPS.map((s): Vec => [s, wholeAnswerAccuracy(s, digits)])
  return (
    <Figure
      caption="An invented family of models. Each step up gets slightly more digits right. Orange shows how often the whole answer is right, if every digit must be correct and mistakes are independent. Both lines describe the same answers."
      controls={
        <>
          <Slider label="Digits in the answer" value={digits} onChange={setDigits} min={1} max={20} step={1} digits={0} />
          <Slider label="Model size step" value={step} onChange={setStep} min={0} max={10} step={1} digits={0} />
          <Divider />
          <Readout label="Digits right" value={percent(digitAccuracy(step))} color={C.blue} />
          <Readout label="Whole answers right" value={percent(wholeAnswerAccuracy(step, digits))} color={C.orange} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 10], ticks: [0, 2, 4, 6, 8, 10], label: 'Model size step' }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Score', format: percent }}
      >
        <Path points={smooth} color={C.blue} />
        <Path points={strict} color={C.orange} />
        <Dot at={smooth[step]} color={C.blue} r={6} />
        <Dot at={strict[step]} color={C.orange} r={6} />
      </Chart>
    </Figure>
  )
}
