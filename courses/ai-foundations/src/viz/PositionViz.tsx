import { useState } from 'react'
import { dot, fmt, type Vec } from '@core/lib/math'
import { rotate } from '../lib/transformer'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Path, Plane } from '@core/viz/Plane'

const QUERY: Vec = [1.6, 0.4]
const KEY: Vec = [1.3, 0.9]
const TURN = Math.PI / 9
const RING = Array.from({ length: 73 }, (_, i): Vec => rotate([2, 0], (i * Math.PI) / 36))

export function PositionViz() {
  const [first, setFirst] = useState(2)
  const [gap, setGap] = useState(3)
  const query = rotate(QUERY, (first + gap) * TURN)
  const key = rotate(KEY, first * TURN)

  return (
    <Figure
      caption="The faint arrows are the query and key before any position is added. Each position turns them by 20 degrees. Slide the first word along the text. Both arrows turn together, the angle between them stays the same, and so does the score."
      controls={
        <>
          <Slider
            label="\text{position of the first word (key)}"
            value={first}
            onChange={setFirst}
            min={0}
            max={14}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Slider label="\text{distance in words}" value={gap} onChange={setGap} min={0} max={9} step={1} digits={0} />
          <Readout label="\text{position of the query}" value={first + gap} color={C.blue} />
          <Readout label="\text{score } \mathbf{q}\cdot\mathbf{k}" value={fmt(dot(query, key))} />
          <Readout label="\text{score without positions}" value={fmt(dot(QUERY, KEY))} />
        </>
      }
    >
      <Plane x={[-2.4, 2.4]} y={[-2.4, 2.4]} width={380} grid={false}>
        <Path points={RING} color={C.faint} width={1.5} dashed />
        <Arrow to={QUERY} color={C.blue} opacity={0.25} />
        <Arrow to={KEY} color={C.orange} opacity={0.25} />
        <Arrow to={key} color={C.orange} label="k" width={3} />
        <Arrow to={query} color={C.blue} label="q" width={3} />
      </Plane>
    </Figure>
  )
}
