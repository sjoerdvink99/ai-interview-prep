import { useState } from 'react'
import { Choices } from '@core/viz/Choices'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { aiAccuracy, CASES, HABITS, PATTERNS, teamAccuracy, type Habit, type Pattern } from '../../lib/boundary'
import { percent } from '../parts'

const keys = <T extends string>(record: Record<T, unknown>) => Object.keys(record) as T[]

export function BoundaryViz() {
  const [pattern, setPattern] = useState<Pattern>('simple')
  const [habit, setHabit] = useState<Habit>('never')
  const [shown, setShown] = useState(true)
  const team = teamAccuracy(pattern, habit)
  return (
    <Figure
      caption="Forty-eight invented cases. A cross marks a case that the AI gets wrong. An outline marks a case that you do yourself, with 80% accuracy. The AI has the same accuracy in all three patterns."
      controls={
        <>
          <ControlLabel>Pattern of the AI errors</ControlLabel>
          <Segmented
            options={keys(PATTERNS).map((value) => ({ value, label: PATTERNS[value].label }))}
            value={pattern}
            onChange={setPattern}
          />
          <ControlLabel>Your habit</ControlLabel>
          <Choices options={keys(HABITS).map((value) => ({ value, label: HABITS[value].label }))} value={habit} onChange={setHabit} />
          <Toggle label="Show the errors" checked={shown} onChange={setShown} />
          <Divider />
          <Readout label="AI alone" value={percent(aiAccuracy(pattern))} color={C.blue} />
          <Readout label="you and the AI" value={percent(team)} color={team > 0.8 ? C.aqua : C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 336 256" role="img" aria-label={`The team is right in ${percent(team)} of cases`}>
        {CASES.map((c) => {
          const [x, y] = [24 + (c.id % 8) * 41, 24 + Math.floor(c.id / 8) * 41]
          const r = c.small ? 8 : 13
          const fill = c.dark ? C.violet : C.amber
          return (
            <g key={c.id}>
              {HABITS[habit].override(c) && (
                <rect x={x - 18} y={y - 18} width={36} height={36} rx={8} fill="none" stroke={C.aqua} strokeWidth={2} />
              )}
              {c.square ? (
                <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={2} fill={fill} opacity={0.75} />
              ) : (
                <circle cx={x} cy={y} r={r} fill={fill} opacity={0.75} />
              )}
              {shown && PATTERNS[pattern].fails(c) && (
                <path d={`M${x - 6} ${y - 6}l12 12m0-12l-12 12`} stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
              )}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
