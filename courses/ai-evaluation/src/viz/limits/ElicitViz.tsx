import { useState } from 'react'
import { range, type Vec } from '@core/lib/math'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Segment } from '@core/viz/Plane'
import { EFFORTS, elicited } from './models'

const LINE = 0.5
const percent = (value: number) => `${Math.round(value * 100)}%`
const MODELS = [
  { id: 'a', name: 'Model A', color: C.blue },
  { id: 'b', name: 'Model B', color: C.violet },
] as const

export function ElicitViz() {
  const [step, setStep] = useState(0)
  return (
    <Figure
      caption="Two invented models on the same test. Each step to the right adds one more way to help the model do its best. The dashed line is a limit that would trigger extra safety measures."
      controls={
        <>
          <Slider label="Steps of effort" value={step} onChange={setStep} min={0} max={5} step={1} digits={0} />
          <p className="claim-text">
            <strong>{step === 0 ? 'Setup' : 'Just added'}</strong>
            {EFFORTS[step]}
          </p>
          <Divider />
          {MODELS.map(({ id, name, color }) => (
            <Readout key={id} label={name} value={percent(elicited(id, step))} color={color} />
          ))}
          <Readout
            label="Over the limit"
            value={
              MODELS.filter(({ id }) => elicited(id, step) > LINE)
                .map(({ name }) => name)
                .join(', ') || 'None'
            }
          />
        </>
      }
    >
      <Chart
        x={{ range: [0, 5], ticks: range(6), label: 'Steps of effort' }}
        y={{ range: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1], label: 'Score', format: percent }}
      >
        <Segment from={[0, LINE]} to={[5, LINE]} color={C.rose} />
        <Label at={[0.1, LINE]} dy={-7} anchor="start" color={C.rose} plain>
          Limit
        </Label>
        {MODELS.map(({ id, color }) => (
          <g key={id}>
            <Path points={range(step + 1).map((i): Vec => [i, elicited(id, i)])} color={color} width={2.5} />
            {range(step + 1).map((i) => (
              <Dot key={i} at={[i, elicited(id, i)]} color={color} r={i === step ? 5.5 : 3.5} />
            ))}
          </g>
        ))}
      </Chart>
    </Figure>
  )
}
