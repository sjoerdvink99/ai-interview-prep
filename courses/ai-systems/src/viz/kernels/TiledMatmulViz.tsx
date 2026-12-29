import { useState } from 'react'
import { range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const N = 12
const CELL = 12
const SIZE = N * CELL
const GAP = 22
const TILES = ['1', '2', '3', '4', '6', '12'] as const
const ORIGIN = { a: [0, SIZE + GAP], b: [SIZE + GAP, 0], c: [SIZE + GAP, SIZE + GAP] }

type Highlight = (r: number, c: number) => string | undefined

function Matrix({
  at: [x0, y0],
  name,
  fill,
  onPick,
}: {
  at: number[]
  name: string
  fill: Highlight
  onPick?: (r: number, c: number) => void
}) {
  return (
    <g>
      {range(N).map((r) =>
        range(N).map((c) => (
          <rect
            key={`${r}-${c}`}
            x={x0 + c * CELL + 0.5}
            y={y0 + r * CELL + 0.5}
            width={CELL - 1}
            height={CELL - 1}
            rx={2}
            fill={fill(r, c) ?? 'var(--surface-2)'}
            className={onPick ? 'clickable' : undefined}
            onClick={onPick && (() => onPick(r, c))}
          />
        )),
      )}
      <text className="viz-label" x={x0 + SIZE / 2} y={y0 + SIZE + 18} textAnchor="middle" fill={C.muted}>
        {name}
      </text>
    </g>
  )
}

export function TiledMatmulViz() {
  const [tileName, setTile] = useState<(typeof TILES)[number]>('4')
  const [pick, setPick] = useState<[number, number]>([0, 1])
  const [step, setStep] = useState(0)
  const T = Number(tileName)
  const steps = N / T
  const k = Math.min(step, steps - 1)
  const [ti, tj] = [Math.floor(pick[0] / T), Math.floor(pick[1] / T)]
  const inside = (v: number, t: number) => Math.floor(v / T) === t

  const loads = (2 * N ** 3) / T
  const tint = (on: boolean, strong: boolean, color: string) =>
    strong ? color : on ? `color-mix(in srgb, ${color} 22%, var(--surface))` : undefined

  return (
    <Figure
      caption="C = A·B with 12×12 matrices. Click a cell of C to choose the output tile (blue). To compute it, the block walks along a strip of A and a strip of B, loading one T×T tile of each into shared memory per step (orange). Every element loaded is then used T times from fast memory instead of being fetched T times from HBM."
      controls={
        <>
          <Formula>{'\\text{loads} = \\frac{2N^3}{T}'}</Formula>
          <Segmented options={TILES} value={tileName} onChange={setTile} />
          <Slider label="\text{step } k" value={k} onChange={setStep} min={0} max={steps - 1} step={1} digits={0} color={C.orange} />
          <Divider />
          <Readout label="T" value={T} />
          <Readout label="\text{steps per tile } N/T" value={steps} />
          <Readout label="\text{loads, naive } 2N^3" value={2 * N ** 3} color={C.muted} />
          <Readout label="\text{loads, tiled}" value={loads} color={C.orange} />
          <Readout label="\text{reuse per load}" value={`${T}×`} color={C.blue} />
          <Readout label="I \text{ (BF16)} = T/2" value={T / 2} />
        </>
      }
    >
      <svg viewBox={`-4 -4 ${2 * SIZE + GAP + 8} ${2 * SIZE + GAP + 28}`}>
        <Matrix at={ORIGIN.a} name="A" fill={(r, c) => tint(inside(r, ti), inside(r, ti) && inside(c, k), C.orange)} />
        <Matrix at={ORIGIN.b} name="B" fill={(r, c) => tint(inside(c, tj), inside(c, tj) && inside(r, k), C.orange)} />
        <Matrix
          at={ORIGIN.c}
          name="C"
          fill={(r, c) => (inside(r, ti) && inside(c, tj) ? C.blue : undefined)}
          onPick={(r, c) => {
            setPick([r, c])
            setStep(0)
          }}
        />
      </svg>
    </Figure>
  )
}
