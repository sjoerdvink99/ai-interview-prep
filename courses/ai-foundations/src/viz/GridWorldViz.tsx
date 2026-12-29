import { useRef, useState } from 'react'
import { ACTIONS, emptyValues, GOAL, greedyPath, GRID, isEnd, PIT, runEpisode, START, WALLS, type Values } from '../lib/agents'
import { fmt, range, seeded } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const CELL = 72
const ARROWS: Record<(typeof ACTIONS)[number], string> = { up: '↑', right: '→', down: '↓', left: '←' }

interface Training {
  values: Values
  episodes: number
  wins: number
  path: number[]
}

const INITIAL: Training = { values: emptyValues(), episodes: 0, wins: 0, path: [START] }

export function GridWorldViz() {
  const [training, setTraining] = useState(INITIAL)
  const [explore, setExplore] = useState(0.3)
  const random = useRef(seeded(4))
  const { values, episodes, wins, path } = training
  const best = greedyPath(values)
  const solved = best[best.length - 1] === GOAL

  const practice = (count: number) =>
    setTraining(
      range(count).reduce((state) => {
        const run = runEpisode(state.values, { explore, discount: 0.9, rate: 0.5 }, random.current)
        const won = run.path[run.path.length - 1] === GOAL
        return { values: run.values, episodes: state.episodes + 1, wins: state.wins + (won ? 1 : 0), path: run.path }
      }, training),
    )

  const center = (cell: number) => `${((cell % GRID.columns) + 0.5) * CELL},${(Math.floor(cell / GRID.columns) + 0.5) * CELL}`

  return (
    <Figure
      caption="The robot starts bottom left. The flag gives +1 and the fire −1. The number in a square is the best future reward the robot expects from there, and the arrow is its favorite move. The orange line is its latest attempt. The robot learns while you press the buttons."
      controls={
        <>
          <button className="button" onClick={() => practice(1)}>
            Try once
          </button>
          <button className="button" onClick={() => practice(50)}>
            Try 50 times
          </button>
          <button
            className="button"
            onClick={() => {
              random.current = seeded(4)
              setTraining(INITIAL)
            }}
          >
            Forget everything
          </button>
          <Slider label="\text{random moves}" value={explore} onChange={setExplore} min={0} max={1} step={0.05} digits={2} />
          <Readout label="\text{attempts}" value={episodes} />
          <Readout label="\text{times it reached the flag}" value={wins} color={C.aqua} />
          <Readout label="\text{knows a route}" value={solved ? `yes, ${best.length - 1} steps` : 'not yet'} color={C.blue} />
        </>
      }
    >
      <svg viewBox={`0 0 ${GRID.columns * CELL} ${GRID.rows * CELL}`}>
        {range(GRID.columns * GRID.rows).map((cell) => {
          const [x, y] = [(cell % GRID.columns) * CELL, Math.floor(cell / GRID.columns) * CELL]
          const value = Math.max(...values[cell])
          const wall = WALLS.includes(cell)
          const known = !wall && !isEnd(cell) && value > 0.0005
          const fill = wall
            ? C.faint
            : cell === GOAL
              ? 'color-mix(in srgb, var(--c3) 35%, var(--surface))'
              : cell === PIT
                ? 'color-mix(in srgb, var(--c2) 35%, var(--surface))'
                : `color-mix(in srgb, var(--c1) ${Math.round(Math.max(0, value) * 55)}%, var(--surface-2))`
          return (
            <g key={cell}>
              <rect x={x + 2} y={y + 2} width={CELL - 4} height={CELL - 4} rx={8} fill={fill} />
              {cell === GOAL && (
                <text x={x + CELL / 2} y={y + CELL / 2 + 9} textAnchor="middle" fontSize={26}>
                  🏁
                </text>
              )}
              {cell === PIT && (
                <text x={x + CELL / 2} y={y + CELL / 2 + 9} textAnchor="middle" fontSize={26}>
                  🔥
                </text>
              )}
              {cell === START && (
                <text x={x + 8} y={y + 22} fontSize={16}>
                  🤖
                </text>
              )}
              {known && (
                <>
                  <text x={x + CELL / 2} y={y + CELL / 2 + 8} textAnchor="middle" fontSize={22} fill={C.ink}>
                    {ARROWS[ACTIONS[values[cell].indexOf(value)]]}
                  </text>
                  <text x={x + CELL - 9} y={y + CELL - 10} textAnchor="end" className="bar-value">
                    {fmt(value)}
                  </text>
                </>
              )}
            </g>
          )
        })}
        <polyline
          points={path.map(center).join(' ')}
          fill="none"
          stroke={C.orange}
          strokeWidth={3}
          strokeOpacity={0.55}
          strokeLinejoin="round"
        />
      </svg>
    </Figure>
  )
}
