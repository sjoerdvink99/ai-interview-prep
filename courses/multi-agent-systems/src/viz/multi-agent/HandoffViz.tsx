import { useState } from 'react'
import { fmt, range, seeded } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Mode = 'summary' | 'schema' | 'artifact'

const MODES: { value: Mode; label: string }[] = [
  { value: 'summary', label: 'Free text' },
  { value: 'schema', label: 'Schema' },
  { value: 'artifact', label: 'Artifact' },
]

const FACTS = 24
const CRITICAL = new Set([0, 3, 7, 11, 16, 20])
const W = 460
const LEFT = 58
const CELL = (W - LEFT) / FACTS
const ROW = 26

const rand = seeded(42)
const DRAWS = range(7).map(() => range(FACTS).map(() => rand()))

function survivors(mode: Mode, retention: number, hops: number) {
  return range(hops + 1).map((hop) =>
    range(FACTS).map(
      (j) => mode === 'artifact' || (mode === 'schema' && CRITICAL.has(j)) || range(hop).every((i) => DRAWS[i][j] < retention),
    ),
  )
}

export function HandoffViz() {
  const [mode, setMode] = useState<Mode>('summary')
  const [retention, setRetention] = useState(0.85)
  const [hops, setHops] = useState(4)

  const rows = survivors(mode, retention, hops)
  const last = rows[hops]
  const kept = last.filter(Boolean).length
  const critical = [...CRITICAL].filter((j) => last[j]).length
  const height = (hops + 1) * ROW + 8

  return (
    <Figure
      caption="Each column is one fact the first agent knew; each row is the state after one more handoff. Outlined columns are the facts the final agent actually needs. Free-text summaries drop each fact with probability 1 − r at every hop, and lost facts never come back. A schema forces the critical fields through. Passing a pointer to a shared artifact keeps everything, at the price of the receiver reading the whole record."
      controls={
        <>
          <Formula>{'\\mathbb{E}[\\text{kept}] = r^{h}'}</Formula>
          <Segmented options={MODES} value={mode} onChange={setMode} />
          <Slider
            label="\text{retention per hop } r"
            value={retention}
            onChange={setRetention}
            min={0.5}
            max={1}
            step={0.01}
            digits={2}
            color={C.aqua}
          />
          <Slider label="\text{handoffs } h" value={hops} onChange={setHops} min={1} max={6} step={1} digits={0} color={C.violet} />
          <Divider />
          <Readout label="\text{facts kept}" value={`${kept} / ${FACTS}`} color={C.aqua} />
          <Readout
            label="\text{critical kept}"
            value={`${critical} / ${CRITICAL.size}`}
            color={critical < CRITICAL.size ? C.rose : C.aqua}
          />
          <Readout label="r^{h}" value={fmt(retention ** hops)} />
          <Readout label="\text{facts read by last agent}" value={mode === 'artifact' ? FACTS : kept} color={C.amber} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        {rows.map((row, hop) => (
          <g key={hop}>
            <text className="viz-text" x={0} y={hop * ROW + ROW / 2 + 4}>
              {hop === 0 ? 'source' : `hop ${hop}`}
            </text>
            {row.map((alive, j) => (
              <rect
                key={j}
                x={LEFT + j * CELL + 1.5}
                y={hop * ROW + 3}
                width={CELL - 3}
                height={ROW - 6}
                rx={3}
                fill={alive ? C.aqua : C.faint}
                fillOpacity={alive ? 0.8 : 0.35}
              />
            ))}
          </g>
        ))}
        {[...CRITICAL].map((j) => (
          <rect
            key={j}
            x={LEFT + j * CELL}
            y={1}
            width={CELL}
            height={height - 6}
            rx={4}
            fill="none"
            stroke={last[j] ? C.ink : C.rose}
            strokeWidth={1.5}
          />
        ))}
      </svg>
    </Figure>
  )
}
