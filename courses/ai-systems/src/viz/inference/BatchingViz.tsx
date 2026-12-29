import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SHAPE = [0.9, 0.2, 0.5, 1, 0.3, 0.7, 0.15, 0.6, 0.4, 0.85, 0.25, 0.55]
const SLOTS = 4
const W = 460
const LEFT = 52
const ROW = 34

type Mode = 'static' | 'continuous'

interface Run {
  id: number
  slot: number
  start: number
  end: number
}

function schedule(lengths: number[], mode: Mode): Run[] {
  if (mode === 'static') {
    let t = 0
    return range(Math.ceil(lengths.length / SLOTS)).flatMap((g) => {
      const group = lengths.slice(g * SLOTS, (g + 1) * SLOTS)
      const runs = group.map((len, slot) => ({ id: g * SLOTS + slot, slot, start: t, end: t + len }))
      t += Math.max(...group)
      return runs
    })
  }
  const free = range(SLOTS).map(() => 0)
  return lengths.map((len, id) => {
    const slot = free.indexOf(Math.min(...free))
    const start = free[slot]
    free[slot] = start + len
    return { id, slot, start, end: start + len }
  })
}

export function BatchingViz() {
  const [mode, setMode] = useState<Mode>('static')
  const [spread, setSpread] = useState(1)

  const lengths = SHAPE.map((p) => Math.round(24 + spread * (p - 0.5) * 40))
  const runs = schedule(lengths, mode)
  const total = Math.max(...runs.map((r) => r.end))
  const busy = lengths.reduce((s, l) => s + l, 0)
  const meanDone = runs.reduce((s, r) => s + r.end, 0) / runs.length
  const x = (t: number) => LEFT + (t / total) * (W - LEFT)

  return (
    <Figure
      caption="Twelve requests, all waiting at time zero, served with room for four sequences per step. Each colored bar is one request generating its tokens; the number is its arrival order. Gaps are slots that sit idle. Static batching holds a slot until the slowest request in its group finishes. Continuous batching fills a slot the moment it frees up."
      controls={
        <>
          <Segmented options={['static', 'continuous'] as const} value={mode} onChange={setMode} />
          <Slider
            label="\text{spread of output lengths}"
            value={spread}
            onChange={setSpread}
            min={0}
            max={1}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Divider />
          <Readout label="\text{decode steps}" value={total} />
          <Readout label="\text{slot utilization}" value={`${Math.round((busy / (SLOTS * total)) * 100)}%`} color={C.blue} />
          <Readout label="\text{mean finish step}" value={fmt(meanDone, 1)} />
          <Readout label="\text{tokens per step}" value={fmt(busy / total, 2)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${SLOTS * ROW + 30}`}>
        {range(SLOTS).map((s) => (
          <g key={s}>
            <rect x={LEFT} y={s * ROW} width={W - LEFT} height={ROW - 6} rx={4} fill={C.faint} opacity={0.35} />
            <text className="viz-text" x={0} y={s * ROW + 19}>
              {`slot ${s + 1}`}
            </text>
          </g>
        ))}
        {runs.map((r) => (
          <g key={r.id}>
            <rect
              x={x(r.start) + 1}
              y={r.slot * ROW}
              width={Math.max(1, x(r.end) - x(r.start) - 2)}
              height={ROW - 6}
              rx={4}
              fill={C.blue}
              opacity={r.id % 2 ? 0.6 : 0.95}
            />
            {x(r.end) - x(r.start) > 16 && (
              <text className="bar-value" x={x(r.start) + 6} y={r.slot * ROW + 18} style={{ fill: 'var(--surface)' }}>
                {r.id + 1}
              </text>
            )}
          </g>
        ))}
        <text className="viz-text" x={LEFT} y={SLOTS * ROW + 20}>
          step 0
        </text>
        <text className="viz-text" x={W} y={SLOTS * ROW + 20} textAnchor="end">
          {`step ${total}`}
        </text>
      </svg>
    </Figure>
  )
}
