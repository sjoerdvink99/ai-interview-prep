import { useState } from 'react'
import { Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Link, Text } from '@core/viz/drawing'

type Phase = 'training' | 'running'
const SPOTS = [60, 180, 300] as const

export function CoachViz() {
  const [phase, setPhase] = useState<Phase>('training')
  const training = phase === 'training'
  return (
    <Figure
      caption="Central training, separate running. The coach sees everything, but it only exists during training."
      controls={
        <>
          <Segmented
            options={[
              { value: 'training', label: 'Training' },
              { value: 'running', label: 'Running' },
            ]}
            value={phase}
            onChange={setPhase}
          />
          <p style={{ margin: 0 }} aria-live="polite">
            {training
              ? 'The coach sees what every agent sees and does. It tells each agent how much its move helped the team.'
              : 'The coach is gone. Every agent decides from its own view, with what it learned.'}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 360 224" role="img" aria-label={training ? 'A coach connected to three agents' : 'Three agents without a coach'}>
        <g opacity={training ? 1 : 0.15}>
          <rect x={120} y={8} width={120} height={36} rx={10} fill={C.violet} />
          <Text x={180} y={31} color="var(--surface)" bold>
            coach
          </Text>
          {SPOTS.map((x) => (
            <g key={x}>
              <Link from={[x - 7, 98]} to={[180 + (x - 180) * 0.3 - 7, 48]} color={C.muted} dashed />
              <Link from={[180 + (x - 180) * 0.3 + 7, 48]} to={[x + 7, 98]} color={C.violet} />
            </g>
          ))}
        </g>
        {SPOTS.map((x, i) => (
          <g key={x}>
            <Agent x={x} y={128} />
            <Link from={[x, 184]} to={[x, 148]} color={C.blue} />
            <rect x={x - 44} y={186} width={88} height={28} rx={8} fill={C.blue} fillOpacity={0.2} />
            <Text x={x} y={204} color={C.ink}>
              own view {i + 1}
            </Text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
