import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { relativeToSelf, SIMULATIONS } from '../../lib/studies'

export function SimulationViz() {
  const [scale, setScale] = useState<'raw' | 'relative'>('raw')
  const values = SIMULATIONS.map(({ share }) => (scale === 'raw' ? share : relativeToSelf(share)))
  return (
    <Figure
      caption="How often a simulation gave the same survey answer as the real person. The last bar shows how often people gave the same answer as they had two weeks earlier. Data from Park et al. (2024), with 1,052 people."
      controls={
        <>
          <Segmented
            options={[
              { value: 'raw', label: 'Same answer' },
              { value: 'relative', label: 'Compared with the person' },
            ]}
            value={scale}
            onChange={setScale}
          />
          <p className="note">The labels say what the model knew about the person. Facts are things like age, gender and region.</p>
          <Divider />
          {SIMULATIONS.map(({ label }, i) => (
            <Readout
              key={label}
              label={label}
              value={`${values[i].toFixed(0)}%`}
              color={i === SIMULATIONS.length - 1 ? C.violet : C.blue}
            />
          ))}
        </>
      }
    >
      <Bars
        values={values}
        labels={SIMULATIONS.map(({ label }) => label)}
        domain={[0, 105]}
        digits={0}
        width={360}
        height={270}
        color={(i) => (i === SIMULATIONS.length - 1 ? C.violet : C.blue)}
      />
    </Figure>
  )
}
