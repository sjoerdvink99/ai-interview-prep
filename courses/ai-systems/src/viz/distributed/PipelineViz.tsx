import { useState } from 'react'
import { range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SCHEDULES = ['GPipe', '1F1B'] as const
type Schedule = (typeof SCHEDULES)[number]

interface Op {
  kind: 'F' | 'B'
  mb: number
}

interface Placed extends Op {
  stage: number
  start: number
  end: number
}

const W = 460
const LEFT = 58
const ROW = 26
const DURATION = { F: 1, B: 2 }

function order(schedule: Schedule, p: number, m: number, s: number): Op[] {
  const F = (mb: number): Op => ({ kind: 'F', mb })
  const B = (mb: number): Op => ({ kind: 'B', mb })
  if (schedule === 'GPipe') return [...range(m).map(F), ...range(m).map(B)]
  const warm = Math.min(p - s - 1, m)
  return [...range(warm).map(F), ...range(m - warm).flatMap((i) => [F(warm + i), B(i)]), ...range(warm).map((i) => B(m - warm + i))]
}

function simulate(schedule: Schedule, p: number, m: number) {
  const queues = range(p).map((s) => order(schedule, p, m, s))
  const done = new Map<string, number>()
  const free = range(p).map(() => 0)
  const placed: Placed[] = []
  const key = (kind: string, s: number, mb: number) => `${kind}${s}:${mb}`
  const dependency = (op: Op, s: number) =>
    op.kind === 'F'
      ? s === 0
        ? 0
        : done.get(key('F', s - 1, op.mb))
      : s === p - 1
        ? done.get(key('F', s, op.mb))
        : done.get(key('B', s + 1, op.mb))
  while (queues.some((q) => q.length)) {
    range(p).forEach((s) => {
      const op = queues[s][0]
      const ready = op && dependency(op, s)
      if (ready === undefined) return
      const start = Math.max(free[s], ready)
      const end = start + DURATION[op.kind]
      free[s] = end
      done.set(key(op.kind, s, op.mb), end)
      placed.push({ ...op, stage: s, start, end })
      queues[s].shift()
    })
  }
  const peak = range(p).map((s) =>
    order(schedule, p, m, s).reduce(
      (acc, op) => {
        const live = acc.live + (op.kind === 'F' ? 1 : -1)
        return { live, max: Math.max(acc.max, live) }
      },
      { live: 0, max: 0 },
    ),
  )
  return { placed, total: Math.max(...free), peak: peak[0].max }
}

export function PipelineViz() {
  const [schedule, setSchedule] = useState<Schedule>('1F1B')
  const [p, setP] = useState(4)
  const [m, setM] = useState(8)
  const { placed, total, peak } = simulate(schedule, p, m)
  const scale = (W - LEFT) / total
  const busy = 3 * m * p
  const bubble = 1 - busy / (total * p)

  return (
    <Figure
      caption="Time runs left to right; each row is one pipeline stage (a GPU holding a slice of the layers). Light blue boxes are forward passes of a micro-batch, dark blue backward passes, which take twice as long. Grey gaps are the bubble: the stage is idle, waiting for work from its neighbour. More micro-batches shrink the bubble; 1F1B keeps the same bubble as GPipe but frees activations sooner."
      controls={
        <>
          <Formula>{'\\text{bubble} = \\frac{p-1}{m+p-1}'}</Formula>
          <Segmented options={SCHEDULES} value={schedule} onChange={setSchedule} />
          <Slider label="p \text{ (stages)}" value={p} onChange={setP} min={2} max={8} step={1} digits={0} color={C.blue} />
          <Slider label="m \text{ (micro-batches)}" value={m} onChange={setM} min={1} max={16} step={1} digits={0} color={C.blue} />
          <Divider />
          <Readout label="\text{bubble (measured)}" value={`${Math.round(bubble * 100)}%`} color={C.muted} />
          <Readout label="\tfrac{p-1}{m+p-1}" value={`${Math.round(((p - 1) / (m + p - 1)) * 100)}%`} />
          <Readout label="\text{stage 0 activations held}" value={`${peak} micro-batches`} color={C.orange} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${p * ROW + 24}`}>
        {range(p).map((s) => (
          <g key={s}>
            <rect x={LEFT} y={s * ROW + 2} width={W - LEFT} height={ROW - 4} rx={3} fill={C.faint} opacity={0.35} />
            <text className="bar-label" x={0} y={s * ROW + ROW / 2 + 4}>
              {`stage ${s}`}
            </text>
          </g>
        ))}
        {placed.map((op) => {
          const width = (op.end - op.start) * scale
          return (
            <g key={`${op.kind}${op.stage}:${op.mb}`}>
              <rect
                x={LEFT + op.start * scale + 0.5}
                y={op.stage * ROW + 2}
                width={width - 1}
                height={ROW - 4}
                rx={3}
                fill={C.blue}
                opacity={op.kind === 'F' ? 0.4 : 1}
              />
              {width > 14 && (
                <text
                  className="bar-value"
                  x={LEFT + op.start * scale + width / 2}
                  y={op.stage * ROW + ROW / 2 + 4}
                  textAnchor="middle"
                  fill={op.kind === 'B' ? 'var(--surface)' : undefined}
                >
                  {op.mb}
                </text>
              )}
            </g>
          )
        })}
        <text className="bar-label" x={W} y={p * ROW + 18} textAnchor="end">
          {`${total} time units`}
        </text>
      </svg>
    </Figure>
  )
}
