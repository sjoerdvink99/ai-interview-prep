import { useState } from 'react'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { linspace } from '@core/lib/math'
import { duration, horizonMinutes } from '../../lib/takeoff'
import { Chart } from '../parts'

const MONTHS = 36
const RATES = { slow: 7, fast: 3.6 }
type Rate = keyof typeof RATES
const log = (minutes: number) => Math.log10(minutes)

export function HorizonViz() {
  const [rate, setRate] = useState<Rate>('slow')
  const [months, setMonths] = useState(0)
  const line = (doubling: number) => linspace(0, MONTHS, 20).map((m): [number, number] => [m, log(horizonMinutes(m, doubling))])
  return (
    <Figure
      caption="A calculation, not a measurement. It starts at 50 minutes in March 2025 and doubles at a constant pace. A work week is 40 hours."
      controls={
        <>
          <Segmented
            options={[
              { value: 'slow', label: 'every 7 months' },
              { value: 'fast', label: 'every 3.6 months' },
            ]}
            value={rate}
            onChange={setRate}
          />
          <Slider
            label="months after March 2025"
            value={months}
            onChange={setMonths}
            min={0}
            max={MONTHS}
            step={1}
            digits={0}
            color={C.ink}
          />
          <Readout label="time horizon" value={duration(horizonMinutes(months, RATES[rate]))} color={C.violet} />
        </>
      }
    >
      <Chart
        x={[0, MONTHS]}
        y={[1.6, 4.8]}
        xTicks={[
          { at: 0, label: 'Mar 25' },
          { at: 12, label: 'Mar 26' },
          { at: 24, label: 'Mar 27' },
          { at: 36, label: 'Mar 28' },
        ]}
        yTicks={[
          { at: log(60), label: '1 h' },
          { at: log(480), label: '8 h' },
          { at: log(2400), label: '1 wk' },
          { at: log(9600), label: '4 wk' },
        ]}
        marker={months}
        lines={(Object.keys(RATES) as Rate[]).map((key) => ({ points: line(RATES[key]), color: key === rate ? C.violet : C.faint }))}
      />
    </Figure>
  )
}
