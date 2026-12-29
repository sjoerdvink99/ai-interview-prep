import { useState } from 'react'
import { playRepeated, STRATEGIES, totals, type Strategy } from '../../lib/games'
import { ControlLabel, Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Text } from '@core/viz/drawing'

const NAMES = Object.keys(STRATEGIES) as Strategy[]
const ROUNDS = 10
const SLIP = 3
const CELL = 31

function Choose({ label, value, onChange }: { label: string; value: Strategy; onChange: (s: Strategy) => void }) {
  return (
    <label className="strategy-choice">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(NAMES.find((name) => name === e.target.value) ?? value)}>
        {NAMES.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  )
}

export function RepeatedViz() {
  const [blue, setBlue] = useState<Strategy>('tit for tat')
  const [orange, setOrange] = useState<Strategy>('always hide')
  const [slip, setSlip] = useState(false)
  const rounds = playRepeated(blue, orange, ROUNDS, slip ? SLIP : undefined)
  const [a, b] = totals(rounds)

  return (
    <Figure
      caption="Ten rounds of the prisoner's dilemma from the first lesson. A green square means the agent shared, and a red square means it hid something. The number is the points for that round."
      controls={
        <>
          <ControlLabel>Pick two strategies</ControlLabel>
          <Choose label="blue" value={blue} onChange={setBlue} />
          <Choose label="orange" value={orange} onChange={setOrange} />
          <Toggle label="blue slips in round 4" checked={slip} onChange={setSlip} />
          <Divider />
          <Readout label="blue total" value={a} color={C.blue} />
          <Readout label="orange total" value={b} color={C.orange} />
          <Readout label="together" value={`${a + b} of 60`} color={C.aqua} />
        </>
      }
    >
      <svg viewBox="0 0 356 136" role="img" aria-label={`Blue scores ${a} and orange scores ${b}`}>
        {([0, 1] as const).map((player) => (
          <Agent key={player} x={14} y={48 + player * 46} color={player ? C.orange : C.blue} size={10} />
        ))}
        {rounds.map((round, i) => (
          <g key={i}>
            <Text x={42 + (i + 0.5) * CELL} y={18}>
              {i + 1}
            </Text>
            {round.moves.map((move, player) => (
              <g key={player}>
                <rect
                  x={42 + i * CELL + 1.5}
                  y={32 + player * 46}
                  width={CELL - 3}
                  height={32}
                  rx={5}
                  fill={move === 'share' ? C.aqua : C.rose}
                  fillOpacity={0.3}
                  stroke={slip && i === SLIP && player === 0 ? C.ink : 'none'}
                  strokeWidth={2}
                />
                <Text x={42 + (i + 0.5) * CELL} y={52 + player * 46} color={C.ink} bold>
                  {round.points[player]}
                </Text>
              </g>
            ))}
          </g>
        ))}
        <Text x={42} y={130} anchor="start">
          round after round
        </Text>
      </svg>
    </Figure>
  )
}
