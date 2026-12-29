import { useMemo, useState } from 'react'
import { add, fmt, scale, softmax, sub, unit, type Vec } from '@core/lib/math'
import { ControlLabel, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Dot, Label, Path, Plane, useFrame } from '@core/viz/Plane'

const MAZE = ['.........', '.###.###.', '.#.....#.', '.#.###.#.', '...#.#...', '.#.#.#.#.', '.#.....#.', '.###.###.', '.........']

const N = MAZE.length
const MOVES: Vec[] = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
]
const START: Vec = [0, 8]
const CHEESE: Vec = [6, 2]
const TARGETS = { 'top-left': [0, 0], 'top-right': [8, 0], 'bottom-right': [8, 8] } satisfies Record<string, Vec>

type Target = keyof typeof TARGETS

const isOpen = ([c, r]: Vec) => r >= 0 && r < N && c >= 0 && c < N && MAZE[r][c] === '.'
const key = ([c, r]: Vec) => r * N + c
const CELLS = MAZE.flatMap((row, r) => [...row].map((_, c): Vec => [c, r])).filter(isOpen)
const center = ([c, r]: Vec): Vec => [c + 0.5, N - r - 0.5]
const clampGrid = ([c, r]: Vec): Vec => [Math.max(0, Math.min(N - 1, c)), Math.max(0, Math.min(N - 1, r))]

function distances(goal: Vec) {
  const dist = new Map([[key(goal), 0]])
  const queue = [goal]
  for (const cell of queue) {
    for (const m of MOVES) {
      const next = add(cell, m)
      if (isOpen(next) && !dist.has(key(next))) {
        dist.set(key(next), dist.get(key(cell))! + 1)
        queue.push(next)
      }
    }
  }
  return dist
}

function nearestOpen(p: Vec) {
  return CELLS.reduce((best, cell) => (Math.hypot(...sub(cell, p)) < Math.hypot(...sub(best, p)) ? cell : best))
}

function Wall({ cell }: { cell: Vec }) {
  const { sx, sy, px } = useFrame()
  return <rect x={sx(cell[0]) + 1} y={sy(N - cell[1]) + 1} width={px - 2} height={px - 2} rx={4} fill="var(--faint)" opacity={0.7} />
}

export function AgentViz() {
  const [target, setTarget] = useState<Target>('top-right')
  const [alpha, setAlpha] = useState(0)
  const [beta, setBeta] = useState(2)
  const { g, goal, policy, path } = useMemo(() => {
    const g = add(CHEESE, scale(sub(TARGETS[target], CHEESE), alpha))
    const goal = nearestOpen(clampGrid(g))
    const dist = distances(goal)
    const probs = (cell: Vec) => {
      const toward = unit(sub(g, cell))
      return softmax(
        MOVES.map((m) => {
          const next = add(cell, m)
          return isOpen(next)
            ? beta * (dist.get(key(cell))! - dist.get(key(next))!) + 0.5 * (m[0] * toward[0] + m[1] * toward[1])
            : -Infinity
        }),
      )
    }
    const policy = CELLS.map((cell) => ({ cell, p: probs(cell) }))
    const path = [START]
    const seen = new Set([key(START)])
    while (path.length < 60 && key(path[path.length - 1]) !== key(goal)) {
      const cell = path[path.length - 1]
      const p = probs(cell)
      const next = add(cell, MOVES[p.indexOf(Math.max(...p))])
      if (seen.has(key(next))) break
      seen.add(key(next))
      path.push(next)
    }
    return { g, goal, policy, path }
  }, [target, alpha, beta])

  const end = path[path.length - 1]
  const outcome = key(end) === key(CHEESE) ? 'the cheese' : key(end) === key(goal) ? `cell (${goal.join(', ')})` : 'stuck'

  return (
    <Figure
      caption="A toy model, not the real network. Blue arrows show the policy in every cell (darker = more likely). The aqua line is the route the mouse takes from the bottom-left. Its choices come from an internal goal vector g, which normally points at the cheese. Steering moves g (violet arrow); the cheese itself never moves."
      controls={
        <>
          <ControlLabel>Steer the goal toward</ControlLabel>
          <div className="chip-row">
            {(Object.keys(TARGETS) as Target[]).map((t) => (
              <button key={t} className="chip" aria-pressed={t === target} onClick={() => setTarget(t)}>
                {t}
              </button>
            ))}
          </div>
          <Slider
            label="\alpha\ \text{(steering strength)}"
            value={alpha}
            onChange={setAlpha}
            min={0}
            max={1}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Slider label="\beta\ \text{(decisiveness)}" value={beta} onChange={setBeta} min={0.2} max={4} step={0.1} />
          <Formula>{"\\mathbf{g}' = \\mathbf{g} + \\alpha\\,(\\mathbf{g}_{\\text{target}} - \\mathbf{g}_{\\text{cheese}})"}</Formula>
          <Formula>{"\\pi(a \\mid s) = \\operatorname{softmax}_a\\big(\\beta\\,\\ell_a(s, \\mathbf{g}')\\big)"}</Formula>
          <Readout label="\text{mouse ends at}" value={outcome} color={C.aqua} />
          <Readout label="\text{steps taken}" value={path.length - 1} />
          <Readout label="\text{goal vector } \mathbf{g}'" value={`(${fmt(g[0], 1)}, ${fmt(g[1], 1)})`} color={C.violet} />
        </>
      }
    >
      <Plane x={[0, N]} y={[0, N]} grid={1} axes={false}>
        {MAZE.flatMap((row, r) => [...row].map((ch, c) => (ch === '#' ? <Wall key={`${c},${r}`} cell={[c, r]} /> : null)))}
        {policy.flatMap(({ cell, p }) =>
          MOVES.map((m, a) =>
            p[a] > 0.08 ? (
              <Arrow
                key={`${key(cell)}-${a}`}
                from={center(cell)}
                to={add(center(cell), [m[0] * 0.36, -m[1] * 0.36])}
                color={C.blue}
                width={1.5}
                opacity={p[a]}
              />
            ) : null,
          ),
        )}
        <Path points={path.map(center)} color={C.aqua} width={3.5} opacity={0.85} />
        {alpha > 0 && <Arrow from={center(CHEESE)} to={center(g)} color={C.violet} width={2.5} />}
        <Label at={add(center(CHEESE), [0, -0.18])}>🧀</Label>
        <Label at={add(center(START), [0, -0.18])}>🐭</Label>
        {alpha > 0 && <Dot at={center(g)} color={C.violet} r={5} label="g′" />}
      </Plane>
    </Figure>
  )
}
