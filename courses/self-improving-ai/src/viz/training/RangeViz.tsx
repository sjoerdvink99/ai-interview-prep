import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { coverage } from '../../lib/answers'
import { AFTER, BEFORE } from '../../lib/training'
import { Chart, logTicks, percent, percentTicks } from '../parts'

const POWERS = linspace(0, 3, 40)

export function RangeViz() {
  const [power, setPower] = useState(0)
  const tries = Math.round(10 ** power)
  return (
    <Figure
      caption="Share of 100 invented problems solved by at least one try. The shape follows the finding of Yue et al. (2025). The numbers are not theirs."
      controls={
        <>
          <Slider label="tries, as a power of ten" value={power} onChange={setPower} min={0} max={3} step={0.1} color={C.ink} />
          <Divider />
          <Readout label="tries" value={tries} />
          <Readout label="before training" value={percent(coverage(BEFORE, tries))} color={C.muted} />
          <Readout label="after training" value={percent(coverage(AFTER, tries))} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={[0, 3]}
        y={[0, 1]}
        xTicks={logTicks(1, 10, 100, 1000)}
        yTicks={percentTicks(0, 0.5, 1)}
        marker={power}
        lines={[
          { points: POWERS.map((x) => [x, coverage(BEFORE, 10 ** x)]), color: C.muted },
          { points: POWERS.map((x) => [x, coverage(AFTER, 10 ** x)]), color: C.aqua },
        ]}
      />
    </Figure>
  )
}
