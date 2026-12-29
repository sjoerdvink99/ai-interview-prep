import { useMemo, useState } from 'react'
import { fmt, range, seeded } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Strategy = 'none' | 'lock' | 'optimistic' | 'worktree'
type Kind = 'work' | 'lost' | 'wasted' | 'wait' | 'merge'

interface Task {
  file: number
  duration: number
}

interface Span {
  lane: number
  start: number
  end: number
  file: number
  kind: Kind
}

const STRATEGIES: { value: Strategy; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'lock', label: 'Locks' },
  { value: 'optimistic', label: 'Optimistic' },
  { value: 'worktree', label: 'Worktrees' },
]

const TASKS = 3
const MERGE_COST = 1.5
const FILES = 'ABCDEFGH'
const W = 460
const LEFT = 62
const LANE = 26
const GAP = 8

const FILL: Record<Kind, string> = { work: C.aqua, lost: C.rose, wasted: C.rose, wait: C.faint, merge: C.amber }

function schedule(agents: number, files: number, seed: number): Task[][] {
  const rand = seeded(seed * 7919 + 17)
  return range(agents).map(() => range(TASKS).map(() => ({ file: Math.floor(rand() * files), duration: 2 + Math.round(rand() * 4) / 2 })))
}

function independent(tasks: Task[][]): Span[] {
  return tasks.flatMap((list, lane) => {
    let t = 0
    return list.map((task) => {
      const span: Span = { lane, start: t, end: t + task.duration, file: task.file, kind: 'work' }
      t = span.end
      return span
    })
  })
}

function uncoordinated(tasks: Task[][]) {
  const spans = independent(tasks)
  return spans.map((a) =>
    spans.some((b) => b.lane !== a.lane && b.file === a.file && b.start < a.end && b.end > a.end) ? { ...a, kind: 'lost' as Kind } : a,
  )
}

function earliest(tasks: Task[][], next: number[], key: (lane: number) => number) {
  return range(tasks.length)
    .filter((lane) => next[lane] < TASKS)
    .reduce((best, lane) => (best < 0 || key(lane) < key(best) ? lane : best), -1)
}

function locked(tasks: Task[][]) {
  const ready = tasks.map(() => 0)
  const next = tasks.map(() => 0)
  const free: number[] = []
  const spans: Span[] = []
  for (let lane = earliest(tasks, next, (l) => ready[l]); lane >= 0; lane = earliest(tasks, next, (l) => ready[l])) {
    const { file, duration } = tasks[lane][next[lane]]
    const start = Math.max(ready[lane], free[file] ?? 0)
    if (start > ready[lane]) spans.push({ lane, start: ready[lane], end: start, file, kind: 'wait' })
    spans.push({ lane, start, end: start + duration, file, kind: 'work' })
    free[file] = ready[lane] = start + duration
    next[lane]++
  }
  return spans
}

function optimistic(tasks: Task[][]) {
  const next = tasks.map(() => 0)
  const attempt = tasks.map((list) => ({ start: 0, end: list[0].duration }))
  const committed: number[] = []
  const spans: Span[] = []
  for (let lane = earliest(tasks, next, (l) => attempt[l].end); lane >= 0; lane = earliest(tasks, next, (l) => attempt[l].end)) {
    const { file } = tasks[lane][next[lane]]
    const { start, end } = attempt[lane]
    const stale = (committed[file] ?? -1) > start
    spans.push({ lane, start, end, file, kind: stale ? 'wasted' : 'work' })
    if (!stale) {
      committed[file] = end
      next[lane]++
    }
    const upcoming = tasks[lane][next[lane]]
    if (upcoming) attempt[lane] = { start: end, end: end + upcoming.duration }
  }
  return spans
}

function worktrees(tasks: Task[][]) {
  const spans = independent(tasks)
  const done = Math.max(...spans.map((s) => s.end))
  const conflicts = range(FILES.length).flatMap((file) => {
    const lanes = new Set(spans.filter((s) => s.file === file).map((s) => s.lane))
    return range(Math.max(0, lanes.size - 1)).map(() => file)
  })
  return [
    ...spans,
    ...conflicts.map((file, i) => ({
      lane: tasks.length,
      start: done + i * MERGE_COST,
      end: done + (i + 1) * MERGE_COST,
      file,
      kind: 'merge' as Kind,
    })),
  ]
}

const SIMULATE: Record<Strategy, (tasks: Task[][]) => Span[]> = { none: uncoordinated, lock: locked, optimistic, worktree: worktrees }

const sum = (spans: Span[], kind: Kind) => spans.filter((s) => s.kind === kind).reduce((t, s) => t + s.end - s.start, 0)
const count = (spans: Span[], kind: Kind) => spans.filter((s) => s.kind === kind).length

export function CollisionViz() {
  const [strategy, setStrategy] = useState<Strategy>('none')
  const [agents, setAgents] = useState(3)
  const [files, setFiles] = useState(3)
  const [seed, setSeed] = useState(1)

  const runs = useMemo(() => {
    const tasks = schedule(agents, files, seed)
    return Object.fromEntries(STRATEGIES.map(({ value }) => [value, SIMULATE[value](tasks)])) as Record<Strategy, Span[]>
  }, [agents, files, seed])

  const spans = runs[strategy]
  const wall = Math.max(...spans.map((s) => s.end))
  const horizon = Math.max(...Object.values(runs).flatMap((r) => r.map((s) => s.end)))
  const lanes = agents + (strategy === 'worktree' ? 1 : 0)
  const sx = (t: number) => LEFT + (t / horizon) * (W - LEFT - 4)
  const height = lanes * (LANE + GAP) + 24
  const shared = 1 - range(agents).reduce((p, i) => p * Math.max(0, 1 - i / files), 1)

  return (
    <Figure
      caption="Each lane is an agent working through three edits; the letter is the file it edits. Aqua is work that lands. Rose is work that is lost (overwritten by someone else) or thrown away (an optimistic commit that found a newer version and had to redo). Grey is time spent waiting for a lock, amber is time spent resolving merge conflicts, one for every extra agent that touched a file. All four strategies share one time axis, so bar lengths compare directly."
      controls={
        <>
          <Segmented options={STRATEGIES} value={strategy} onChange={setStrategy} />
          <Slider label="\text{agents } n" value={agents} onChange={setAgents} min={2} max={5} step={1} digits={0} color={C.aqua} />
          <Slider label="\text{files } k" value={files} onChange={setFiles} min={1} max={8} step={1} digits={0} color={C.aqua} />
          <button className="chip" onClick={() => setSeed(seed + 1)}>
            New schedule
          </button>
          <Divider />
          <Readout label="\text{lost updates}" value={count(spans, 'lost')} color={C.rose} />
          <Readout label="\text{redone work}" value={fmt(sum(spans, 'wasted'), 1)} color={C.rose} />
          <Readout label="\text{waiting}" value={fmt(sum(spans, 'wait'), 1)} color={C.faint} />
          <Readout label="\text{merge conflicts}" value={count(spans, 'merge')} color={C.amber} />
          <Readout label="\text{wall-clock}" value={fmt(wall, 1)} />
          <Readout label="\text{result correct}" value={count(spans, 'lost') ? 'no' : 'yes'} />
          <Divider />
          <Readout label="P(\text{shared file})" value={fmt(shared)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        {range(Math.floor(horizon / 2) + 1).map((k) => (
          <g key={k}>
            <line x1={sx(2 * k)} x2={sx(2 * k)} y1={0} y2={height - 20} stroke="var(--grid)" />
            <text className="viz-text" x={sx(2 * k)} y={height - 6} textAnchor="middle">
              {2 * k}
            </text>
          </g>
        ))}
        {range(lanes).map((lane) => (
          <text key={lane} className="viz-text" x={0} y={lane * (LANE + GAP) + LANE / 2 + 4}>
            {lane < agents ? `agent ${lane + 1}` : 'merge'}
          </text>
        ))}
        {spans.map((s, i) => {
          const [x, w, y] = [sx(s.start), sx(s.end) - sx(s.start), s.lane * (LANE + GAP)]
          const hollow = s.kind === 'wasted' || s.kind === 'wait'
          return (
            <g key={i}>
              <rect
                x={x + 1}
                y={y}
                width={Math.max(1, w - 2)}
                height={LANE}
                rx={5}
                fill={FILL[s.kind]}
                fillOpacity={hollow ? 0.25 : 0.85}
                stroke={FILL[s.kind]}
                strokeDasharray={s.kind === 'wasted' ? '4 3' : undefined}
              />
              {s.kind !== 'wait' && w > 16 && (
                <text className="viz-word" x={x + w / 2} y={y + LANE / 2 + 4} textAnchor="middle" fill="var(--ink)">
                  {FILES[s.file]}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
