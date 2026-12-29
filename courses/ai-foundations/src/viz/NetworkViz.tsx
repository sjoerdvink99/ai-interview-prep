import { useState } from 'react'
import { fmt, gaussianSampler, relu } from '@core/lib/math'
import { Figure, Formula, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Weights = { W1: number[][]; b1: number[]; W2: number[]; b2: number }

const INITIAL: Weights = {
  W1: [
    [1, -1],
    [-1, 1],
    [0.8, 0.8],
  ],
  b1: [0, 0, -0.5],
  W2: [1, 1, -1.2],
  b2: 0,
}

function randomWeights(seed: number): Weights {
  const g = gaussianSampler(seed)
  const r = () => Math.round(g() * 10) / 10
  return {
    W1: [
      [r(), r()],
      [r(), r()],
      [r(), r()],
    ],
    b1: [r() / 2, r() / 2, r() / 2],
    W2: [r(), r(), r()],
    b2: r() / 2,
  }
}

const W = 460
const H = 340
const COLS = [70, 230, 390]
const rows = (n: number) => Array.from({ length: n }, (_, i) => 150 + (i - (n - 1) / 2) * 100)

function Edge({ from, to, w }: { from: [number, number]; to: [number, number]; w: number }) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke={w >= 0 ? C.blue : C.orange}
      strokeWidth={0.5 + Math.min(Math.abs(w), 2.5) * 2}
      strokeOpacity={0.75}
      strokeLinecap="round"
    />
  )
}

function Node({ at, value, name, index, note }: { at: [number, number]; value: number; name: string; index?: number; note?: string }) {
  const level = Math.min(Math.abs(value) / 2, 1) * 70
  return (
    <g>
      <circle
        cx={at[0]}
        cy={at[1]}
        r={24}
        fill={`color-mix(in srgb, ${value >= 0 ? 'var(--c1)' : 'var(--c2)'} ${level}%, var(--surface))`}
        stroke={C.faint}
        strokeWidth={1.5}
      />
      <text x={at[0]} y={at[1] + 4} textAnchor="middle" className="bar-value">
        {fmt(value)}
      </text>
      <text x={at[0]} y={at[1] - 31} textAnchor="middle" className="viz-label" fontSize={14} fill={C.ink}>
        {name}
        {index !== undefined && (
          <tspan dy={4} fontSize={10}>
            {index}
          </tspan>
        )}
      </text>
      {note && (
        <text x={at[0]} y={at[1] + 40} textAnchor="middle" className="viz-text">
          {note}
        </text>
      )}
    </g>
  )
}

export function NetworkViz() {
  const [x, setX] = useState([1, 0.5])
  const [weights, setWeights] = useState(INITIAL)
  const [seed, setSeed] = useState(1)
  const { W1, b1, W2, b2 } = weights
  const z = W1.map((row, i) => row[0] * x[0] + row[1] * x[1] + b1[i])
  const h = z.map(relu)
  const y = h.reduce((s, hi, i) => s + hi * W2[i], b2)
  const [inY, hidY, outY] = [rows(2), rows(3), rows(1)]

  return (
    <Figure
      caption="Values flow left to right. Each line is one weight: blue is positive, orange is negative, thicker is larger. Under each hidden neuron is its pre-activation z; ReLU turns a negative z into an output of 0, which switches the neuron off."
      controls={
        <>
          <Slider label="x_1\ \text{(input 1)}" value={x[0]} onChange={(v) => setX([v, x[1]])} min={-2} max={2} />
          <Slider label="x_2\ \text{(input 2)}" value={x[1]} onChange={(v) => setX([x[0], v])} min={-2} max={2} />
          <Formula>{'\\mathbf{h} = \\mathrm{ReLU}(W_1\\mathbf{x} + \\mathbf{b}_1)'}</Formula>
          <Formula>{'y = \\mathbf{w}_2\\cdot\\mathbf{h} + b_2'}</Formula>
          <button
            className="button"
            onClick={() => {
              setWeights(randomWeights(seed))
              setSeed(seed + 1)
            }}
          >
            Randomize weights
          </button>
          <button className="button" onClick={() => setWeights(INITIAL)}>
            Reset weights
          </button>
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {inY.map((yi, i) => hidY.map((yj, j) => <Edge key={`a${i}${j}`} from={[COLS[0], yi]} to={[COLS[1], yj]} w={W1[j][i]} />))}
        {hidY.map((yj, j) => (
          <Edge key={`b${j}`} from={[COLS[1], yj]} to={[COLS[2], outY[0]]} w={W2[j]} />
        ))}
        {inY.map((yi, i) => (
          <Node key={`x${i}`} at={[COLS[0], yi]} value={x[i]} name="x" index={i + 1} />
        ))}
        {hidY.map((yj, j) => (
          <Node key={`h${j}`} at={[COLS[1], yj]} value={h[j]} name="h" index={j + 1} note={`z = ${fmt(z[j])}${z[j] < 0 ? ' → off' : ''}`} />
        ))}
        <Node at={[COLS[2], outY[0]]} value={y} name="y" />
        {['input', 'hidden (ReLU)', 'output'].map((t, i) => (
          <text key={t} x={COLS[i]} y={H - 6} textAnchor="middle" className="viz-text">
            {t}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
