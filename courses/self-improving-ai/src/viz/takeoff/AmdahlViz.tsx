import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { speedLimit, speedup } from '../../lib/takeoff'
import { Chart, logTicks } from '../parts'

export function AmdahlViz() {
  const [share, setShare] = useState(0.8)
  const [power, setPower] = useState(1)
  const faster = 10 ** power
  return (
    <Figure
      caption="Speedup of a whole research project when AI speeds up only part of it. Each step to the right makes AI ten times faster."
      controls={
        <>
          <Slider
            label="share of the work AI speeds up"
            value={share}
            onChange={setShare}
            min={0.1}
            max={0.95}
            step={0.05}
            digits={2}
            color={C.aqua}
          />
          <Slider label="AI speed, as a power of ten" value={power} onChange={setPower} min={0} max={3} step={0.1} color={C.ink} />
          <Divider />
          <Readout label="AI is faster by" value={`${Math.round(faster)}×`} />
          <Readout label="project is faster by" value={`${speedup(share, faster).toFixed(1)}×`} color={C.aqua} />
          <Readout label="never more than" value={`${speedLimit(share).toFixed(1)}×`} />
        </>
      }
    >
      <Chart
        x={[0, 3]}
        y={[0, 20]}
        xTicks={logTicks(1, 10, 100, 1000)}
        yTicks={[0, 5, 10, 15, 20].map((at) => ({ at, label: `${at}×` }))}
        marker={power}
        level={speedLimit(share)}
        lines={[{ points: linspace(0, 3, 40).map((x) => [x, speedup(share, 10 ** x)]), color: C.aqua }]}
      />
    </Figure>
  )
}
