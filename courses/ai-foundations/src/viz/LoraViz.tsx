import { useState } from 'react'
import { loraParameters } from '../lib/training'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const WIDTH = 4096
const SIDE = 150
const RANKS = [1, 2, 4, 8, 16, 32, 64, 128, 256]

export function LoraViz() {
  const [level, setLevel] = useState(3)
  const rank = RANKS[level]
  const full = WIDTH * WIDTH
  const small = loraParameters(WIDTH, rank)
  const strip = 5 + level * 4

  return (
    <Figure
      caption="Gray: the original weights of one layer, frozen. Orange: two thin matrices that are trained. Multiplied together they have the same shape as the gray square, so they can be added to it. The strips are drawn thicker than they really are."
      controls={
        <>
          <Slider label="\text{rank } r = 2^x" value={level} onChange={setLevel} min={0} max={8} step={1} digits={0} color={C.orange} />
          <Readout label="r" value={rank} color={C.orange} />
          <Readout label="\text{frozen weights}" value={full.toLocaleString('en-US')} color={C.faint} />
          <Readout label="\text{trained weights}" value={small.toLocaleString('en-US')} color={C.orange} />
          <Readout label="\text{share that is trained}" value={`${((small / full) * 100).toPrecision(2)}%`} />
        </>
      }
    >
      <svg viewBox="0 0 460 220">
        <rect x={10} y={40} width={SIDE} height={SIDE} rx={6} fill="var(--surface-2)" stroke={C.faint} />
        <text x={10 + SIDE / 2} y={40 + SIDE / 2 + 5} textAnchor="middle" fontSize={15} fill={C.muted}>
          W (frozen)
        </text>
        <text x={186} y={122} textAnchor="middle" fontSize={26} fill={C.ink}>
          +
        </text>
        <rect x={212} y={40} width={strip} height={SIDE} rx={3} fill={C.orange} />
        <text x={212 + strip / 2} y={30} textAnchor="middle" fontSize={15} fill={C.orange}>
          B
        </text>
        <text x={272} y={122} textAnchor="middle" fontSize={22} fill={C.ink}>
          ×
        </text>
        <rect x={294} y={40 + SIDE / 2 - strip / 2} width={SIDE} height={strip} rx={3} fill={C.orange} />
        <text x={294 + SIDE / 2} y={30 + SIDE / 2 - strip / 2} textAnchor="middle" fontSize={15} fill={C.orange}>
          A
        </text>
        <text x={10 + SIDE / 2} y={210} textAnchor="middle" className="viz-text">
          4096 × 4096
        </text>
        <text x={212 + strip / 2} y={210} textAnchor="middle" className="viz-text">
          4096 × {rank}
        </text>
        <text x={294 + SIDE / 2} y={210} textAnchor="middle" className="viz-text">
          {rank} × 4096
        </text>
      </svg>
    </Figure>
  )
}
