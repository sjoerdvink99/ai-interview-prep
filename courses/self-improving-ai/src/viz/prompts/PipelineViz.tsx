import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { gainFrom, pipeline } from '../../lib/prompts'

const NAMES = ['search', 'read', 'answer']

export function PipelineViz() {
  const [steps, setSteps] = useState([0.9, 0.6, 0.95])
  const gains = steps.map((_, i) => 100 * gainFrom(steps, i, 0.05))
  const best = gains.indexOf(Math.max(...gains))
  return (
    <Figure
      caption="An invented system with three steps that must all succeed. The bars show how many points the whole system gains when one step gets 5 points better."
      controls={
        <>
          {NAMES.map((name, i) => (
            <Slider
              key={name}
              label={`${name} succeeds`}
              value={steps[i]}
              onChange={(value) => setSteps(steps.map((step, j) => (j === i ? value : step)))}
              min={0.3}
              max={1}
              step={0.05}
              digits={2}
              color={i === best ? C.aqua : C.blue}
            />
          ))}
          <Divider />
          <Readout label="whole system succeeds" value={`${(100 * pipeline(steps)).toFixed(1)}%`} />
          <Readout label="improve first" value={NAMES[best]} color={C.aqua} />
        </>
      }
    >
      <Bars
        values={gains}
        labels={NAMES}
        domain={[0, 5]}
        digits={1}
        color={(i) => (i === best ? C.aqua : C.blue)}
        width={360}
        height={240}
        title="points gained"
      />
    </Figure>
  )
}
