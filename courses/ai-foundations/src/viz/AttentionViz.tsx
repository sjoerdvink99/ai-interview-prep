import { useState } from 'react'
import { fmt, softmax } from '@core/lib/math'
import { Figure, Formula, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TOKENS = ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'tired']

const K = [
  [0, 0, 0, 1],
  [1, 1, 0, 0],
  [0, 0, 1, 0.3],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [1, 0, 0, 0],
  [0, 0, 0, 1],
  [0.3, 0.3, 0, 0.5],
  [0, 0, 1, 0.3],
  [0, 0.5, 0.5, 0],
]

const Q = [
  [0, 0, 0, 1],
  [0, 0, 0.5, 1],
  [1, 1, 0, 0],
  [1, 1, 0.5, 0],
  [0, 0, 1, 0.5],
  [0, 0, 2, 0.5],
  [0, 0, 1.5, 0.5],
  [2, 3, 0, 0],
  [1, 2, 0, 0.5],
  [1, 3, 0, 0],
]

const D_K = 4
const W = 460
const CELL = 24
const SLOT = W / TOKENS.length
const ARC_H = 120
const LEFT = 70
const GRID_TOP = ARC_H + 80

const cellFill = (w: number) => `color-mix(in srgb, var(--c1) ${Math.round(w * 100)}%, var(--surface))`

export function AttentionViz() {
  const [query, setQuery] = useState(7)
  const [causal, setCausal] = useState(false)
  const [scaled, setScaled] = useState(true)

  const weights = Q.map((q, i) => {
    const scores = K.map((k, j) => (causal && j > i ? -Infinity : q.reduce((s, qd, d) => s + qd * k[d], 0) / (scaled ? Math.sqrt(D_K) : 1)))
    return softmax(scores)
  })
  const row = weights[query]
  const top = row
    .map((w, j) => ({ w, j }))
    .sort((a, b) => b.w - a.w)
    .slice(0, 3)
  const cx = (i: number) => SLOT * (i + 0.5)
  const height = GRID_TOP + CELL * TOKENS.length + 10

  return (
    <Figure
      caption="Click any word to make it the query (orange). The arcs show where it looks: a thicker arc is a larger attention weight. The grid holds every weight at once: row i is query i, column j is key j, darker blue is a larger weight, and every row adds up to 1."
      controls={
        <>
          <Formula>{'\\mathrm{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)'}</Formula>
          <Toggle label="Causal mask (each word only sees itself and earlier words)" checked={causal} onChange={setCausal} />
          <Toggle label="Divide scores by √dₖ" checked={scaled} onChange={setScaled} />
          <div className="viz-text">Where “{TOKENS[query]}” looks most (attention weight)</div>
          {top.map(({ w, j }) => (
            <Readout key={j} label={`\\text{${TOKENS[j].replace("'", '’')}}`} value={fmt(w)} color={C.blue} />
          ))}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        {row.map((w, j) => {
          if (w < 0.01 || j === query) return null
          const [x1, x2] = [cx(query), cx(j)]
          const lift = Math.min(ARC_H - 10, 20 + Math.abs(x1 - x2) * 0.45)
          return (
            <path
              key={j}
              d={`M${x1},${ARC_H} Q${(x1 + x2) / 2},${ARC_H - lift * 1.6} ${x2},${ARC_H}`}
              fill="none"
              stroke={C.blue}
              strokeWidth={1 + w * 10}
              strokeOpacity={0.25 + w * 0.75}
              strokeLinecap="round"
            />
          )
        })}
        {TOKENS.map((t, i) => (
          <g key={t + i} onClick={() => setQuery(i)} className="clickable">
            <rect
              x={SLOT * i + 2}
              y={ARC_H + 6}
              width={SLOT - 4}
              height={26}
              rx={6}
              fill={i === query ? C.orange : cellFill(row[i] * 0.6)}
            />
            <text x={cx(i)} y={ARC_H + 23} textAnchor="middle" fontSize={11} fill={i === query ? '#fff' : C.ink}>
              {t}
            </text>
          </g>
        ))}
        <text className="viz-text" x={LEFT + CELL * TOKENS.length + 4} y={GRID_TOP - 6}>
          keys
        </text>
        <text className="viz-text" x={0} y={GRID_TOP - 6}>
          queries
        </text>
        {TOKENS.map((t, i) => (
          <g key={`h${i}`}>
            <text
              x={LEFT - 6}
              y={GRID_TOP + CELL * i + 16}
              textAnchor="end"
              fontSize={10}
              fill={i === query ? C.orange : C.muted}
              className="clickable"
              onClick={() => setQuery(i)}
            >
              {t}
            </text>
            <text
              x={LEFT + CELL * i + CELL / 2}
              y={GRID_TOP - 6}
              textAnchor="middle"
              fontSize={9}
              fill={C.muted}
              transform={`rotate(-35 ${LEFT + CELL * i + CELL / 2} ${GRID_TOP - 6})`}
            >
              {t}
            </text>
            {weights[i].map((w, j) => (
              <rect
                key={j}
                x={LEFT + CELL * j}
                y={GRID_TOP + CELL * i}
                width={CELL - 2}
                height={CELL - 2}
                rx={3}
                fill={cellFill(w)}
                onClick={() => setQuery(i)}
                className="clickable"
              />
            ))}
          </g>
        ))}
        <rect
          x={LEFT - 2}
          y={GRID_TOP + CELL * query - 2}
          width={CELL * TOKENS.length + 2}
          height={CELL + 2}
          rx={4}
          fill="none"
          stroke={C.orange}
          strokeWidth={2}
        />
      </svg>
    </Figure>
  )
}
