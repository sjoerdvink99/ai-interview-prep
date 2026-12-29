import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { doublingTimes, nextOverLast } from '../../lib/takeoff'

export function DoublingViz() {
  const [r, setR] = useState(1)
  const times = doublingTimes(r, 7)
  const ratio = nextOverLast(r)
  const color = r > 1 ? C.rose : r < 1 ? C.blue : C.muted
  return (
    <Figure
      caption="Months needed for each doubling of software quality, if AI does all research and the number of chips stays the same. The first doubling takes 12 months by assumption."
      controls={
        <>
          <Slider label="r" value={r} onChange={setR} min={0.6} max={2} step={0.1} color={color} />
          <Readout label="next doubling takes" value={`× ${ratio.toFixed(2)}`} color={color} />
          <Readout label="progress" value={r > 1 ? 'speeds up' : r < 1 ? 'slows down' : 'stays steady'} />
          <Readout label="7 doublings take" value={`${Math.round(times.reduce((sum, time) => sum + time, 0))} months`} />
        </>
      }
    >
      <Bars
        values={times}
        labels={times.map((_, i) => String(i + 1))}
        domain={[0, Math.max(24, ...times)]}
        digits={0}
        color={color}
        width={380}
        height={240}
        title="months per doubling"
      />
    </Figure>
  )
}
