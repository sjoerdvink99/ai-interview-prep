import { useState } from 'react'
import { fmt, relu } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Hidden = 'A' | 'B' | 'C' | 'D'
type Acts = Record<Hidden | 'y', number>
type Input = [number, number]
type Mode = 'denoise' | 'noise'

const HIDDEN: Hidden[] = ['A', 'B', 'C', 'D']
const CLEAN_INPUT: Input = [1, 0.5]
const CORRUPT_INPUT: Input = [0, 0.5]

function run([x1, x2]: Input, patch: Partial<Record<Hidden, number>> = {}): Acts {
  const A = patch.A ?? relu(x1 + 0.2 * x2)
  const B = patch.B ?? relu(x2 - 0.3)
  const Cv = patch.C ?? relu(1.5 * A - 0.5 * B)
  const D = patch.D ?? relu(0.6 * A + 0.5 * B)
  return { A, B, C: Cv, D, y: 2 * Cv + 1.5 * D - 1 }
}

const CLEAN = run(CLEAN_INPUT)
const CORRUPT = run(CORRUPT_INPUT)

function effect(mode: Mode, nodes: Hidden[]) {
  const [base, source] = mode === 'denoise' ? [CORRUPT_INPUT, CLEAN] : [CLEAN_INPUT, CORRUPT]
  const y = run(base, Object.fromEntries(nodes.map((n) => [n, source[n]]))).y
  const gap = CLEAN.y - CORRUPT.y
  return { y, score: mode === 'denoise' ? (y - CORRUPT.y) / gap : (CLEAN.y - y) / gap }
}

const POS: Record<Hidden | 'x1' | 'x2' | 'y', [number, number]> = {
  x1: [44, 84],
  x2: [44, 202],
  A: [170, 84],
  B: [170, 202],
  C: [300, 84],
  D: [300, 202],
  y: [420, 143],
}

const EDGES: [keyof typeof POS, keyof typeof POS, number][] = [
  ['x1', 'A', 1],
  ['x2', 'A', 0.2],
  ['x2', 'B', 1],
  ['A', 'C', 1.5],
  ['B', 'C', -0.5],
  ['A', 'D', 0.6],
  ['B', 'D', 0.5],
  ['C', 'y', 2],
  ['D', 'y', 1.5],
]

export function PatchingViz() {
  const [mode, setMode] = useState<Mode>('denoise')
  const [patched, setPatched] = useState<Hidden[]>(['C'])
  const base = mode === 'denoise' ? CORRUPT_INPUT : CLEAN_INPUT
  const source = mode === 'denoise' ? CLEAN : CORRUPT
  const acts = run(base, Object.fromEntries(patched.map((n) => [n, source[n]])))
  const { score } = effect(mode, patched)
  const toggle = (n: Hidden) => setPatched(patched.includes(n) ? patched.filter((p) => p !== n) : [...patched, n])
  const values: Record<keyof typeof POS, number> = { ...acts, x1: base[0], x2: base[1] }

  return (
    <Figure
      caption="A tiny network run on two inputs that differ only in x₁. Click hidden units A–D to patch them (violet). Under each unit you see its value in the clean run (blue) and the corrupted run (orange). Edge thickness is the weight's size; blue edges are positive weights, orange negative. The bar chart patches one unit at a time."
      controls={
        <>
          <Segmented
            options={[
              { value: 'denoise', label: 'Denoise' },
              { value: 'noise', label: 'Noise' },
            ]}
            value={mode}
            onChange={setMode}
          />
          <Formula>
            {mode === 'denoise'
              ? '\\text{recovered} = \\frac{m_{\\text{patch}} - m_{\\text{corr}}}{m_{\\text{clean}} - m_{\\text{corr}}}'
              : '\\text{damage} = \\frac{m_{\\text{clean}} - m_{\\text{patch}}}{m_{\\text{clean}} - m_{\\text{corr}}}'}
          </Formula>
          <Readout
            label={mode === 'denoise' ? '\\text{recovered}' : '\\text{damage}'}
            value={`${Math.round(score * 100)}%`}
            color={C.violet}
          />
          <Readout label="m_{\text{patch}}" value={fmt(acts.y)} />
          <Readout label="m_{\text{clean}}" value={fmt(CLEAN.y)} color={C.blue} />
          <Readout label="m_{\text{corr}}" value={fmt(CORRUPT.y)} color={C.orange} />
        </>
      }
    >
      <div className="figure-stack">
        <svg viewBox="0 0 470 262">
          <text className="viz-text" x={0} y={12}>
            {mode === 'denoise'
              ? 'Showing the corrupted run (x₁ = 0) with violet units copied from the clean run'
              : 'Showing the clean run (x₁ = 1) with violet units copied from the corrupted run'}
          </text>
          {EDGES.map(([a, b, w]) => (
            <line
              key={a + b}
              x1={POS[a][0]}
              y1={POS[a][1]}
              x2={POS[b][0]}
              y2={POS[b][1]}
              stroke={w > 0 ? C.blue : C.orange}
              strokeWidth={0.8 + Math.abs(w) * 1.6}
              opacity={0.35}
            />
          ))}
          {(Object.keys(POS) as (keyof typeof POS)[]).map((k) => {
            const [x, y] = POS[k]
            const hidden = HIDDEN.includes(k as Hidden)
            const on = patched.includes(k as Hidden)
            const ref = k === 'x1' || k === 'x2' ? null : [CLEAN[k as Hidden | 'y'], CORRUPT[k as Hidden | 'y']]
            return (
              <g key={k} onClick={hidden ? () => toggle(k as Hidden) : undefined} style={{ cursor: hidden ? 'pointer' : undefined }}>
                <circle
                  cx={x}
                  cy={y}
                  r={24}
                  fill={on ? 'color-mix(in srgb, var(--c4) 18%, var(--surface))' : 'var(--surface)'}
                  stroke={on ? C.violet : hidden ? C.ink : C.muted}
                  strokeWidth={on ? 2.5 : 1.5}
                />
                <text x={x} y={y + 4} textAnchor="middle" fontSize={13} fontFamily="var(--mono)" fill="var(--ink)">
                  {fmt(values[k])}
                </text>
                <text className="viz-label" x={x} y={y - 31} textAnchor="middle" fill={on ? C.violet : C.ink}>
                  {k === 'y' ? 'm' : k}
                </text>
                {ref && (
                  <text className="viz-text" x={x} y={y + 40} textAnchor="middle">
                    <tspan fill={C.blue}>{fmt(ref[0])}</tspan> / <tspan fill={C.orange}>{fmt(ref[1])}</tspan>
                  </text>
                )}
              </g>
            )
          })}
        </svg>
        <Bars
          title={`Patch one unit at a time: fraction of the gap ${mode === 'denoise' ? 'recovered' : 'destroyed'} (1 = all of it)`}
          values={HIDDEN.map((n) => effect(mode, [n]).score)}
          labels={HIDDEN}
          color={(i) => (patched.includes(HIDDEN[i]) ? C.violet : C.blue)}
          height={170}
        />
      </div>
    </Figure>
  )
}
