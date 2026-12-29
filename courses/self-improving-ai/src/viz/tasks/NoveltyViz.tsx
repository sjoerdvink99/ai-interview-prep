import { useState } from 'react'
import { range } from '@core/lib/math'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { aimAtGoal, GOAL, GRID, isWall, reachesGoal, seekNovelty, START, type Cell } from '../../lib/tasks'

const SIZE = 24
type Search = 'goal' | 'novelty'

export function NoveltyViz() {
  const [search, setSearch] = useState<Search>('goal')
  const [steps, setSteps] = useState(10)
  const seen = search === 'goal' ? aimAtGoal(steps) : seekNovelty(steps)
  const found = reachesGoal(seen)
  const dot = ([x, y]: Cell, color: string) => <circle cx={(x + 0.5) * SIZE} cy={(y + 0.5) * SIZE} r={7} fill={color} />
  return (
    <Figure
      caption="A map with a wall between the start (blue) and the goal (orange). Purple cells have been visited."
      controls={
        <>
          <Segmented
            options={[
              { value: 'goal', label: 'Get closer' },
              { value: 'novelty', label: 'Go somewhere new' },
            ]}
            value={search}
            onChange={setSearch}
          />
          <Slider label="steps" value={steps} onChange={setSteps} min={0} max={80} step={1} digits={0} />
          <Readout label="places visited" value={seen.length} color={C.violet} />
          <Readout label="goal reached" value={found ? 'yes' : 'no'} color={found ? C.aqua : C.rose} />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${GRID.width * SIZE} ${GRID.height * SIZE}`}
        role="img"
        aria-label={found ? 'The search reached the goal' : 'The search has not reached the goal'}
      >
        {range(GRID.height).flatMap((y) =>
          range(GRID.width).map((x) => {
            const visited = seen.some((cell) => cell[0] === x && cell[1] === y)
            return (
              <rect
                key={`${x}-${y}`}
                x={x * SIZE + 1}
                y={y * SIZE + 1}
                width={SIZE - 2}
                height={SIZE - 2}
                rx={4}
                fill={isWall([x, y]) ? C.ink : visited ? C.violet : 'var(--surface-2)'}
                opacity={visited ? 0.55 : 1}
              />
            )
          }),
        )}
        {dot(START, C.blue)}
        {dot(GOAL, C.orange)}
      </svg>
    </Figure>
  )
}
