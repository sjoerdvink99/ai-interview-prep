import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Plane } from '@core/viz/Plane'
import { averageQuality, spread, stories } from '../../lib/effects'
import { percent } from '../parts'

const START = stories(0, 0)

export function SamenessViz() {
  const [share, setShare] = useState(0)
  const [pull, setPull] = useState(0.5)
  const list = stories(share, pull)
  return (
    <Figure
      caption="Sixty invented stories. Stories that lie close together are alike. The AI lifts the grade of each story and pulls it toward the same idea."
      controls={
        <>
          <Slider
            label="share of writers with AI"
            value={share}
            onChange={setShare}
            min={0}
            max={1}
            step={0.1}
            digits={1}
            color={C.orange}
          />
          <Slider label="how much they take from it" value={pull} onChange={setPull} min={0} max={1} step={0.1} color={C.rose} />
          <Divider />
          <Readout label="average grade" value={averageQuality(list).toFixed(1)} color={C.aqua} />
          <Readout label="variety, start is 100%" value={percent(spread(list) / spread(START))} color={C.violet} />
        </>
      }
    >
      <Plane x={[-1.4, 1.4]} y={[-1.2, 1.2]} width={350} grid={false} axes={false}>
        {list.map(({ at, ai }, i) => (
          <Dot key={i} at={at} color={ai ? C.orange : C.violet} r={6} />
        ))}
      </Plane>
    </Figure>
  )
}
