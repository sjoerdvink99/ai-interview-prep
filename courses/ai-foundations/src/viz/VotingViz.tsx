import { useState } from 'react'
import { majorityAccuracy } from '../lib/agents'
import { fmt, range } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const [W, H, LEFT, TOP, BOTTOM] = [460, 280, 44, 14, 42]
const VOTES = range(26).map((i) => 2 * i + 1)
const px = (votes: number) => LEFT + ((votes - 1) / 50) * (W - LEFT - 8)
const py = (value: number) => TOP + (1 - value) * (H - TOP - BOTTOM)

export function VotingViz() {
  const [single, setSingle] = useState(0.6)
  const [votes, setVotes] = useState(1)
  const result = majorityAccuracy(single, votes)

  return (
    <Figure
      caption="The model solves the same yes-or-no problem several times and the majority answer wins. The curve is exact if the attempts are independent. Real attempts by one model share mistakes, so real gains are smaller."
      controls={
        <>
          <Slider label="\text{one attempt is right}" value={single} onChange={setSingle} min={0.3} max={0.95} step={0.05} digits={2} />
          <Slider
            label="\text{number of attempts}"
            value={votes}
            onChange={setVotes}
            min={1}
            max={51}
            step={2}
            digits={0}
            color={C.orange}
          />
          <Readout label="\text{majority is right}" value={`${fmt(result * 100, 1)}%`} color={C.blue} />
          <Readout label="\text{cost}" value={`${votes}×`} color={C.orange} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {[0, 0.25, 0.5, 0.75, 1].map((value) => (
          <g key={value}>
            <line x1={LEFT} x2={W} y1={py(value)} y2={py(value)} stroke="var(--grid)" />
            <text x={LEFT - 8} y={py(value) + 4} textAnchor="end" className="viz-text">
              {value * 100}%
            </text>
          </g>
        ))}
        <line x1={LEFT} x2={W} y1={py(single)} y2={py(single)} stroke={C.muted} strokeDasharray="5 5" />
        <polyline
          points={VOTES.map((n) => `${px(n)},${py(majorityAccuracy(single, n))}`).join(' ')}
          fill="none"
          stroke={C.blue}
          strokeWidth={3}
        />
        <circle cx={px(votes)} cy={py(result)} r={7} fill={C.orange} className="dot" />
        {[1, 11, 21, 31, 41, 51].map((n) => (
          <text key={n} x={px(n)} y={H - 24} textAnchor="middle" className="viz-text">
            {n}
          </text>
        ))}
        <text x={(W + LEFT) / 2} y={H - 5} textAnchor="middle" className="viz-text">
          number of attempts
        </text>
      </svg>
    </Figure>
  )
}
