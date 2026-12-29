import { useState } from 'react'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const STATES = [
  { name: 'Checking a suggestion', share: 22.4, ai: true },
  { name: 'Writing new code', share: 14.05, ai: false },
  { name: 'Editing the last suggestion', share: 11.9, ai: true },
  { name: 'Writing a prompt', share: 11.56, ai: true },
  { name: 'Testing and debugging', share: 11.31, ai: false },
  { name: 'Thinking about new code', share: 10.91, ai: false },
  { name: 'Looking up documentation', share: 7.45, ai: false },
  { name: 'Editing own code', share: 4.28, ai: false },
  { name: 'Waiting for a suggestion', share: 4.2, ai: true },
  { name: 'Leaving a check for later', share: 1.39, ai: true },
] as const

export function CodingTimeViz() {
  const [show, setShow] = useState<'all' | 'ai'>('all')
  const withAi = STATES.filter(({ ai }) => ai).reduce((sum, { share }) => sum + share, 0)
  return (
    <Figure
      caption="Share of session time of 21 programmers who used Copilot. Data from Mozannar et al. (2024). Two very small groups are left out."
      controls={
        <>
          <Segmented
            options={[
              { value: 'all', label: 'All work' },
              { value: 'ai', label: 'Work with the AI' },
            ]}
            value={show}
            onChange={setShow}
          />
          <Divider />
          <Readout label="time spent on the assistant" value={`${withAi.toFixed(0)}%`} color={C.orange} />
          <Readout label="suggestions accepted" value="34%" />
        </>
      }
    >
      <svg viewBox="0 0 350 330" role="img" aria-label="Ten activities and their share of the time">
        {STATES.map(({ name, share, ai }, i) => (
          <g key={name} opacity={show === 'all' || ai ? 1 : 0.2}>
            <text className="viz-text" x={2} y={17 + i * 32} fill={C.ink}>
              {name}
            </text>
            <rect x={196} y={5 + i * 32} width={share * 4.8} height={17} rx={4} fill={ai ? C.orange : C.blue} />
            <text className="viz-text" x={202 + share * 4.8} y={18 + i * 32} fill={C.muted}>
              {share.toFixed(0)}%
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
