import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { coverage, picked, PROBLEMS } from '../../lib/answers'
import { Chart, logTicks, percent, percentTicks } from '../parts'

const POWERS = linspace(0, 3, 40)

export function ManyTriesViz() {
  const [power, setPower] = useState(1)
  const [accuracy, setAccuracy] = useState(0.9)
  const tries = Math.round(10 ** power)
  return (
    <Figure
      caption="60 invented problems, from easy to nearly impossible. The check is right equally often about good and bad answers. The number of tries grows tenfold with each step to the right."
      controls={
        <>
          <Slider label="tries, as a power of ten" value={power} onChange={setPower} min={0} max={3} step={0.1} color={C.ink} />
          <Slider
            label="accuracy of the check"
            value={accuracy}
            onChange={setAccuracy}
            min={0.6}
            max={1}
            step={0.01}
            digits={2}
            color={C.orange}
          />
          <Divider />
          <Readout label="tries" value={tries} />
          <Readout label="solved by some try" value={percent(coverage(PROBLEMS, tries))} color={C.blue} />
          <Readout label="solved and picked" value={percent(picked(PROBLEMS, tries, accuracy))} color={C.orange} />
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
          { points: POWERS.map((x) => [x, coverage(PROBLEMS, 10 ** x)]), color: C.blue },
          { points: POWERS.map((x) => [x, picked(PROBLEMS, 10 ** x, accuracy)]), color: C.orange },
        ]}
      />
    </Figure>
  )
}
