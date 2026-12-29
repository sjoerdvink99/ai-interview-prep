import { useState } from 'react'
import {
  equilibria,
  gainFromSwitching,
  GAMES,
  isEquilibrium,
  payoff,
  type Cell,
  type Choice,
  type Game,
  type GameId,
} from '../../lib/games'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Link, Text } from '@core/viz/drawing'

const SIZE = 104
const [LEFT, TOP] = [112, 66]
const PLAYER_COLORS = [C.blue, C.orange] as const
const center = ([a, b]: Cell) => [LEFT + (b + 0.5) * SIZE, TOP + (a + 0.5) * SIZE] as const

function SwitchArrow({ cell, player }: { cell: Cell; player: Choice }) {
  const [x, y] = center(cell)
  const [a, b] = cell
  const color = PLAYER_COLORS[player]
  if (player === 0) return <Link from={[x - 34, y + (a ? -34 : 34)]} to={[x - 34, y + (a ? -70 : 70)]} color={color} width={3} />
  return <Link from={[x + (b ? -34 : 34), y + 34]} to={[x + (b ? -70 : 70), y + 34]} color={color} width={3} />
}

function describe(game: Game, cell: Cell, player: Choice) {
  const gain = gainFromSwitching(game, cell, player)
  return gain > 0 ? `yes, gains ${gain}` : 'no'
}

interface PayoffVizProps {
  games: readonly GameId[]
  showStable?: boolean
  caption: string
}

export function PayoffViz({ games, showStable, caption }: PayoffVizProps) {
  const [id, setId] = useState(games[0])
  const [cell, setCell] = useState<Cell>([0, 0])
  const game: Game = GAMES[id]
  const stable = equilibria(game).length

  return (
    <Figure
      caption={caption}
      controls={
        <>
          {games.length > 1 && (
            <Segmented options={games.map((value) => ({ value, label: GAMES[value].name }))} value={id} onChange={setId} />
          )}
          <p style={{ margin: 0 }}>Click a square. An arrow shows an agent that would rather switch.</p>
          <Divider />
          <Readout label="blue wants to switch" value={describe(game, cell, 0)} color={C.blue} />
          <Readout label="orange wants to switch" value={describe(game, cell, 1)} color={C.orange} />
          <Readout
            label="stable here"
            value={isEquilibrium(game, cell) ? 'yes' : 'no'}
            color={isEquilibrium(game, cell) ? C.aqua : C.rose}
          />
          {showStable && <Readout label="stable squares" value={stable} />}
        </>
      }
    >
      <svg viewBox="0 0 330 284" role="group" aria-label={`${game.name}. Points for blue and orange`}>
        <Agent x={LEFT + SIZE} y={26} color={C.orange} size={11} />
        <Agent x={16} y={TOP + SIZE} color={C.blue} size={11} />
        {game.moves.map((move, i) => (
          <g key={move}>
            <Text x={LEFT + (i + 0.5) * SIZE} y={56} color={C.orange} bold>
              {move}
            </Text>
            <Text x={LEFT - 8} y={TOP + (i + 0.5) * SIZE + 4} anchor="end" color={C.blue} bold>
              {move}
            </Text>
          </g>
        ))}
        {([0, 1] as const).flatMap((a) =>
          ([0, 1] as const).map((b) => {
            const here = cell[0] === a && cell[1] === b
            const [x, y] = center([a, b])
            const [blue, orange] = payoff(game, [a, b])
            const marked = showStable && isEquilibrium(game, [a, b])
            const pick = () => setCell([a, b])
            return (
              <g
                key={`${a}${b}`}
                role="button"
                tabIndex={0}
                aria-pressed={here}
                aria-label={`Blue picks ${game.moves[a]}, orange picks ${game.moves[b]}. Blue gets ${blue}, orange gets ${orange}`}
                style={{ cursor: 'pointer' }}
                onClick={pick}
                onKeyDown={(e) => e.key === 'Enter' && pick()}
              >
                <rect
                  x={x - SIZE / 2 + 2}
                  y={y - SIZE / 2 + 2}
                  width={SIZE - 4}
                  height={SIZE - 4}
                  rx={10}
                  fill={marked ? C.aqua : 'var(--surface-2)'}
                  fillOpacity={marked ? 0.18 : 1}
                  stroke={here ? C.ink : C.faint}
                  strokeWidth={here ? 2.5 : 1}
                />
                <text x={x - 16} y={y + 8} textAnchor="middle" fontSize={24} fontWeight={650} fill={C.blue}>
                  {blue}
                </text>
                <text x={x + 18} y={y + 8} textAnchor="middle" fontSize={24} fontWeight={650} fill={C.orange}>
                  {orange}
                </text>
              </g>
            )
          }),
        )}
        {([0, 1] as const).map((player) =>
          gainFromSwitching(game, cell, player) > 0 ? <SwitchArrow key={player} cell={cell} player={player} /> : null,
        )}
      </svg>
    </Figure>
  )
}
