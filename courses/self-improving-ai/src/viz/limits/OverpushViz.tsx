import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { bestPush, measured, real } from '../../lib/limits'
import { Chart, ticks } from '../parts'

export function OverpushViz() {
  const [push, setPush] = useState(1)
  const [quality, setQuality] = useState(1)
  const xs = linspace(0, 6, 50)
  return (
    <Figure
      caption="The score the system can see and the quality you want, as you optimize harder. The shape follows the best-of-n formula of Gao et al. (2022), with invented numbers."
      controls={
        <>
          <Slider label="how hard you optimize" value={push} onChange={setPush} min={0} max={6} step={0.1} color={C.ink} />
          <Slider label="quality of the judge" value={quality} onChange={setQuality} min={0.5} max={2} step={0.1} color={C.violet} />
          <Divider />
          <Readout label="measured score" value={measured(push).toFixed(1)} color={C.violet} />
          <Readout label="real quality" value={real(push, quality).toFixed(1)} color={C.aqua} />
          <Readout label="best place to stop" value={bestPush(quality).toFixed(1)} />
        </>
      }
    >
      <Chart
        x={[0, 6]}
        y={[-4, 8]}
        xTicks={[
          { at: 0, label: 'a little' },
          { at: 6, label: 'a lot' },
        ]}
        yTicks={ticks(-4, 0, 4, 8)}
        marker={push}
        lines={[
          { points: xs.map((x) => [x, measured(x)]), color: C.violet, dashed: true },
          { points: xs.map((x) => [x, real(x, quality)]), color: C.aqua },
        ]}
      />
    </Figure>
  )
}
