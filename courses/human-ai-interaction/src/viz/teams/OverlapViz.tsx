import { useState } from 'react'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { AI_WRONG, CASES, overlap, PERSON_WRONG } from '../../lib/teams'
import { percent } from '../parts'

export function OverlapViz() {
  const [shared, setShared] = useState(6)
  const [picking, setPicking] = useState(0.5)
  const { bestAlone, ceiling, team, disagree } = overlap(shared, picking)
  const kind = (i: number) => {
    if (i < AI_WRONG - shared) return 'ai'
    if (i < AI_WRONG) return 'both'
    return i < AI_WRONG + PERSON_WRONG - shared ? 'person' : 'none'
  }
  const color = { ai: C.blue, both: C.rose, person: C.violet, none: C.faint }
  return (
    <Figure
      caption="Forty invented cases. You are right in 70% and the AI in 80%. Only the overlap of the mistakes changes."
      controls={
        <>
          <Slider
            label="mistakes you share"
            value={shared}
            onChange={setShared}
            min={0}
            max={AI_WRONG}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Slider
            label="skill at picking who is right"
            value={picking}
            onChange={setPicking}
            min={0}
            max={1}
            step={0.05}
            digits={2}
            color={C.aqua}
          />
          <Divider />
          <Readout label="cases where you disagree" value={disagree} />
          <Readout label="best of the two alone" value={percent(bestAlone)} color={C.blue} />
          <Readout label="team" value={percent(team)} color={team > bestAlone ? C.aqua : C.rose} />
          <Readout label="most a team could reach" value={percent(ceiling)} />
        </>
      }
    >
      <svg viewBox="0 0 344 262" role="img" aria-label={`${shared} shared mistakes. The team is right in ${percent(team)} of cases.`}>
        {range(CASES).map((i) => (
          <rect
            key={i}
            x={4 + (i % 8) * 42}
            y={4 + Math.floor(i / 8) * 38}
            width={36}
            height={32}
            rx={7}
            fill={color[kind(i)]}
            opacity={kind(i) === 'none' ? 0.5 : 0.85}
          />
        ))}
        {(
          [
            ['ai', 'only the AI is wrong', 8, 212],
            ['person', 'only you are wrong', 180, 212],
            ['both', 'both are wrong', 8, 240],
            ['none', 'both are right', 180, 240],
          ] as const
        ).map(([key, label, x, y]) => (
          <g key={key}>
            <rect x={x} y={y - 11} width={14} height={14} rx={4} fill={color[key]} />
            <text className="viz-text" x={x + 21} y={y + 1} fill={C.ink}>
              {label}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
