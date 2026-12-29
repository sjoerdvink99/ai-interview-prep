import { useState } from 'react'
import { fmt, gaussianSampler, range } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const ROWS = 8
const COLS = 16
const sample = gaussianSampler(21)
const WEIGHTS = range(ROWS).map(() => range(COLS).map(() => sample()))
const MAX = Math.max(...WEIGHTS.flat().map(Math.abs))
const PATTERNS = ['unstructured', '2:4'] as const
const CELL = 28

function keepMask(pattern: (typeof PATTERNS)[number], sparsity: number) {
  if (pattern === '2:4')
    return WEIGHTS.map((row) =>
      row.map((w, j) => {
        const group = row.slice(j - (j % 4), j - (j % 4) + 4).map(Math.abs)
        return group.filter((v) => v > Math.abs(w)).length < 2
      }),
    )
  const sorted = WEIGHTS.flat()
    .map(Math.abs)
    .sort((a, b) => a - b)
  const cut = sorted[Math.floor(sparsity * sorted.length)]
  return WEIGHTS.map((row) => row.map((w) => Math.abs(w) >= cut))
}

export function SparsityViz() {
  const [pattern, setPattern] = useState<(typeof PATTERNS)[number]>('unstructured')
  const [sparsity, setSparsity] = useState(0.5)
  const keep = keepMask(pattern, sparsity)
  const all = WEIGHTS.flat()
  const kept = all.filter((_, i) => keep[Math.floor(i / COLS)][i % COLS])
  const mass = (xs: number[]) => xs.reduce((s, w) => s + w * w, 0)

  return (
    <Figure
      caption="A weight matrix; darker cells are larger weights. Magnitude pruning removes the smallest weights. Unstructured pruning removes them wherever they are, which keeps the most important weights but leaves a pattern GPUs cannot exploit. The 2:4 pattern keeps exactly the 2 largest of every 4 consecutive weights (outlined groups), which sparse tensor cores can skip at full speed."
      controls={
        <>
          <Segmented options={PATTERNS} value={pattern} onChange={setPattern} />
          {pattern === 'unstructured' && (
            <Slider label="\text{sparsity}" value={sparsity} onChange={setSparsity} min={0} max={0.9} step={0.05} digits={2} />
          )}
          <Divider />
          <Readout label="\text{weights removed}" value={`${Math.round((1 - kept.length / all.length) * 100)}%`} />
          <Readout label="\text{squared magnitude kept}" value={`${Math.round((mass(kept) / mass(all)) * 100)}%`} color={C.blue} />
          <Readout label="\text{tensor-core speedup}" value={pattern === '2:4' ? 'up to 2×' : '≈ 1×'} color={C.amber} />
          <Readout label="\text{min kept } |w|" value={fmt(Math.min(...kept.map(Math.abs)), 2)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}>
        {WEIGHTS.map((row, i) =>
          row.map((w, j) => (
            <rect
              key={`${i}-${j}`}
              x={j * CELL + 1.5}
              y={i * CELL + 1.5}
              width={CELL - 3}
              height={CELL - 3}
              rx={4}
              fill={keep[i][j] ? `color-mix(in srgb, var(--c1) ${Math.round(15 + 85 * (Math.abs(w) / MAX))}%, var(--surface))` : 'none'}
              stroke={keep[i][j] ? 'none' : C.faint}
            />
          )),
        )}
        {pattern === '2:4' &&
          range(ROWS).map((i) =>
            range(COLS / 4).map((g) => (
              <rect
                key={`${i}-${g}`}
                x={g * 4 * CELL + 0.5}
                y={i * CELL + 0.5}
                width={4 * CELL - 1}
                height={CELL - 1}
                rx={5}
                fill="none"
                stroke={C.muted}
              />
            )),
          )}
      </svg>
    </Figure>
  )
}
