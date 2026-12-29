import { useState } from 'react'
import { ownEffect, teamScore } from '../../lib/learning'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Text } from '@core/viz/drawing'

type Signal = 'team' | 'own'
const COLUMN = 88
const signed = (value: number) => (value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0')

export function CreditViz() {
  const [pushing, setPushing] = useState([true, true, false, false])
  const [signal, setSignal] = useState<Signal>('team')
  const score = teamScore(pushing)
  const moves = score + pushing.filter(Boolean).length > 0
  const toggle = (robot: number) => setPushing(pushing.map((active, i) => (i === robot ? !active : active)))

  return (
    <Figure
      caption="A box moves when at least two robots push. That earns the team 10 points. Every robot that pushes costs 1 point of energy. The number under a robot is the signal it learns from."
      controls={
        <>
          <p style={{ margin: 0 }}>Click a robot to let it push or rest.</p>
          <Segmented
            options={[
              { value: 'team', label: 'Team score' },
              { value: 'own', label: 'Own effect' },
            ]}
            value={signal}
            onChange={setSignal}
          />
          <Divider />
          <Readout label="the box" value={moves ? 'moves' : 'stays'} color={moves ? C.aqua : C.rose} />
          <Readout label="team score" value={signed(score)} color={C.amber} />
        </>
      }
    >
      <svg viewBox="0 0 360 220" role="group" aria-label="Four robots and a box">
        <rect
          x={moves ? 150 : 120}
          y={14}
          width={120}
          height={58}
          rx={6}
          fill={C.amber}
          opacity={moves ? 0.5 : 0.25}
          stroke={C.amber}
          strokeWidth={2}
        />
        <Text x={moves ? 210 : 180} y={48} color={C.ink} bold>
          heavy box
        </Text>
        <line x1={0} x2={360} y1={74} y2={74} stroke={C.muted} strokeWidth={2} />
        {pushing.map((active, i) => {
          const x = 48 + i * COLUMN
          const value = signal === 'team' ? score : ownEffect(pushing, i)
          return (
            <g
              key={i}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={`Robot ${i + 1} ${active ? 'pushes' : 'rests'}, signal ${value}`}
              style={{ cursor: 'pointer' }}
              onClick={() => toggle(i)}
              onKeyDown={(e) => e.key === 'Enter' && toggle(i)}
            >
              <rect
                x={x - 40}
                y={84}
                width={80}
                height={132}
                rx={10}
                fill="var(--surface-2)"
                stroke={active ? C.aqua : C.faint}
                strokeWidth={2}
              />
              <Agent x={x} y={122} color={active ? C.aqua : C.muted} />
              <Text x={x} y={158} color={active ? C.ink : C.muted}>
                {active ? 'pushes' : 'rests'}
              </Text>
              <text
                x={x}
                y={198}
                textAnchor="middle"
                fontSize={24}
                fontWeight={650}
                fill={value > 0 ? C.aqua : value < 0 ? C.rose : C.muted}
              >
                {signed(value)}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
