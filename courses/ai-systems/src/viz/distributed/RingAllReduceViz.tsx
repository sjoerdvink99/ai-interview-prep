import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SIZES = ['3', '4', '6', '8'] as const
const W = 460
const LEFT = 64
const TOP = 26
const ROW = 34

const mod = (a: number, p: number) => ((a % p) + p) % p
const count = (mask: number) => mask.toString(2).replace(/0/g, '').length

function sendsAt(p: number, t: number) {
  const reduce = t < p - 1
  const k = reduce ? t : t - (p - 1)
  return { reduce, chunkOf: (g: number) => (reduce ? mod(g - k, p) : mod(g + 1 - k, p)) }
}

function simulate(p: number, steps: number) {
  let state = range(p).map((g) => range(p).map(() => 1 << g))
  for (let t = 0; t < steps; t++) {
    const { reduce, chunkOf } = sendsAt(p, t)
    const next = state.map((row) => [...row])
    range(p).forEach((g) => {
      const c = chunkOf(g)
      const to = (g + 1) % p
      next[to][c] = reduce ? next[to][c] | state[g][c] : state[g][c]
    })
    state = next
  }
  return state
}

export function RingAllReduceViz() {
  const [size, setSize] = useState<(typeof SIZES)[number]>('4')
  const [rawStep, setStep] = useState(0)
  const p = Number(size)
  const total = 2 * (p - 1)
  const step = Math.min(rawStep, total)
  const state = simulate(p, step)
  const next = step < total ? sendsAt(p, step) : undefined
  const cell = (W - LEFT) / p
  const height = TOP + p * ROW + 8
  const phase = step === total ? 'done' : step < p - 1 ? 'reduce-scatter' : 'all-gather'

  return (
    <Figure
      caption="Each row is one GPU and each column one chunk (1/p of the gradient). The shade shows how many GPUs’ contributions a chunk already holds; a solid cell is the full sum. Violet outlines mark the chunk each GPU sends to its right-hand neighbour in the next step. Step through: first every GPU ends up owning one fully reduced chunk (reduce-scatter), then the finished chunks travel round the ring (all-gather)."
      controls={
        <>
          <Formula>{'t = 2\\,\\frac{p-1}{p}\\,\\frac{S}{\\beta}'}</Formula>
          <Segmented options={SIZES.map((s) => ({ value: s, label: `p = ${s}` }))} value={size} onChange={setSize} />
          <Slider label="\text{step}" value={step} onChange={setStep} min={0} max={total} step={1} digits={0} color={C.violet} />
          <Divider />
          <Readout label="\text{phase}" value={phase} color={C.violet} />
          <Readout label="\text{sent per GPU}" value={`${step}/${p} · S`} />
          <Readout label="\text{total per GPU}" value={`${fmt((2 * (p - 1)) / p, 2)} · S`} />
          <Readout label="\text{naive root receives}" value={`${p - 1} · S`} color={C.rose} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        {range(p).map((c) => (
          <text key={c} className="bar-label" x={LEFT + cell * (c + 0.5)} y={14} textAnchor="middle">
            {`chunk ${c}`}
          </text>
        ))}
        {state.map((row, g) => (
          <g key={g}>
            <text className="bar-label" x={0} y={TOP + ROW * g + ROW / 2 + 4}>
              {`GPU ${g}`}
            </text>
            {row.map((mask, c) => {
              const n = count(mask)
              const sending = next?.chunkOf(g) === c
              return (
                <g key={c}>
                  <rect
                    x={LEFT + cell * c + 2}
                    y={TOP + ROW * g + 2}
                    width={cell - 4}
                    height={ROW - 4}
                    rx={5}
                    fill={`color-mix(in srgb, var(--c1) ${Math.round((n / p) * 100)}%, var(--surface))`}
                    stroke={sending ? C.violet : C.faint}
                    strokeWidth={sending ? 2.5 : 1}
                  />
                  <text
                    className="bar-value"
                    x={LEFT + cell * (c + 0.5)}
                    y={TOP + ROW * g + ROW / 2 + 4}
                    textAnchor="middle"
                    fill={n / p > 0.55 ? 'var(--surface)' : undefined}
                  >
                    {n === p ? 'Σ' : `${n}/${p}`}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
      </svg>
    </Figure>
  )
}
