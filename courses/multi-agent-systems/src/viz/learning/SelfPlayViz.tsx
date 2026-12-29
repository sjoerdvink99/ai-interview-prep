import { useState } from 'react'
import { selfPlay, weakness, type Mix, type Opponent } from '../../lib/learning'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Text } from '@core/viz/drawing'

const ROCK = [30, 236] as const
const PAPER = [330, 236] as const
const SCISSORS = [180, 30] as const
const ROUNDS = 300

const place = ([rock, paper, scissors]: Mix) => [0, 1].map((axis) => rock * ROCK[axis] + paper * PAPER[axis] + scissors * SCISSORS[axis])

const HISTORY: Record<Opponent, Mix[]> = { latest: selfPlay('latest', ROUNDS), 'all past': selfPlay('all past', ROUNDS) }
const percent = (share: number) => `${(share * 100).toFixed(0)}%`

export function SelfPlayViz() {
  const [opponent, setOpponent] = useState<Opponent>('latest')
  const [round, setRound] = useState(1)
  const past = HISTORY[opponent].slice(0, round)
  const now = past[round - 1]
  const [x, y] = place(now)
  const points = past.map((mix) =>
    place(mix)
      .map((v) => v.toFixed(1))
      .join(','),
  )

  return (
    <Figure
      caption="Rock, paper, scissors against yourself. A corner means you always play that move. The center is the even mix, which nobody can beat. The dot is the opponent you train against."
      controls={
        <>
          <ControlLabel>Train against</ControlLabel>
          <Segmented
            options={[
              { value: 'latest', label: 'The latest version' },
              { value: 'all past', label: 'All past versions' },
            ]}
            value={opponent}
            onChange={setOpponent}
          />
          <Slider label="round" value={round} onChange={setRound} min={1} max={ROUNDS} step={1} digits={0} color={C.violet} />
          <Divider />
          <Readout label="rock" value={percent(now[0])} />
          <Readout label="paper" value={percent(now[1])} />
          <Readout label="scissors" value={percent(now[2])} />
          <Readout label="a perfect rival wins by" value={weakness(now).toFixed(2)} color={weakness(now) > 0.2 ? C.rose : C.aqua} />
        </>
      }
    >
      <svg viewBox="0 0 360 266" role="img" aria-label={`Round ${round}, ${opponent}`}>
        <path d={`M${ROCK}L${PAPER}L${SCISSORS}Z`} fill="var(--surface-2)" stroke={C.faint} strokeWidth={2} />
        <Text x={ROCK[0]} y={258}>
          rock
        </Text>
        <Text x={PAPER[0]} y={258}>
          paper
        </Text>
        <Text x={SCISSORS[0]} y={18}>
          scissors
        </Text>
        <circle cx={180} cy={167.3} r={9} fill="none" stroke={C.aqua} strokeWidth={2.5} />
        <Text x={196} y={188} anchor="start" color={C.aqua} bold>
          even mix
        </Text>
        <polyline points={points.join(' ')} fill="none" stroke={C.violet} strokeWidth={1.5} opacity={0.6} strokeLinejoin="round" />
        <circle cx={x} cy={y} r={7} fill={C.violet} />
      </svg>
    </Figure>
  )
}
