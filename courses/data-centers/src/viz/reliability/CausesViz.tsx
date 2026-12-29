import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Chips } from './parts'

const CAUSES = [
  { name: 'power', share: 45, color: C.amber, text: 'A UPS, a switch or a generator does not take over when it should.' },
  {
    name: 'cooling',
    share: 14,
    color: C.blue,
    text: 'A chiller or pump stops, the room heats up and servers shut down to protect themselves.',
  },
  { name: 'network', share: 11, color: C.aqua, text: 'The servers run, but nobody can reach them. A wrong setting is a common reason.' },
  { name: 'IT systems', share: 9, color: C.violet, text: 'The computers or their software fail inside a healthy building.' },
  { name: 'fire suppression', share: 6, color: C.orange, text: 'The system that puts out fires goes off, sometimes without a fire.' },
  { name: 'security', share: 5, color: C.rose, text: 'An attack, a wrong access setting, or a rushed security update.' },
  { name: 'fire', share: 2, color: C.rose, text: 'Rare, but it can destroy a whole building.' },
  { name: 'other company', share: 2, color: C.muted, text: 'An outside supplier of an online service goes down.' },
  { name: 'colocation', share: 1, color: C.muted, text: 'The landlord of a shared building has the problem.' },
  { name: 'unknown', share: 4, color: C.muted, text: 'Nobody found out, so nobody can prevent the next one.' },
] as const

type Cause = (typeof CAUSES)[number]['name']

const NAMES = CAUSES.map((cause) => cause.name)
const SQUARES = CAUSES.flatMap((cause) => Array.from({ length: cause.share }, () => cause))
const COLUMNS = 11
const CELL = 32

export function CausesViz() {
  const [picked, setPicked] = useState<Cause>('power')
  const cause = CAUSES.find(({ name }) => name === picked) ?? CAUSES[0]

  return (
    <Figure
      caption="Each square is one percent of the answers. 96 operators named the main cause of their latest outage that mattered. The shares are rounded, so they add up to 99. Source: Uptime Institute Global Data Center Survey 2025."
      controls={
        <>
          <ControlLabel>Pick a cause</ControlLabel>
          <Chips options={NAMES} isOn={(name) => name === picked} onToggle={setPicked} />
          <Divider />
          <Readout label={cause.name} value={`${cause.share}%`} color={cause.color} />
          <p style={{ margin: 0 }}>{cause.text}</p>
        </>
      }
    >
      <svg viewBox={`0 0 ${COLUMNS * CELL} ${9 * CELL}`} role="img" aria-label={`${cause.name} caused ${cause.share} percent of outages`}>
        {SQUARES.map((square, i) => {
          const x = Math.floor(i / 9) * CELL
          const y = (i % 9) * CELL
          return (
            <rect
              key={i}
              x={x + 2}
              y={y + 2}
              width={CELL - 4}
              height={CELL - 4}
              rx={4}
              fill={square.color}
              opacity={square.name === picked ? 1 : 0.22}
              style={{ cursor: 'pointer' }}
              onClick={() => setPicked(square.name)}
            />
          )
        })}
      </svg>
    </Figure>
  )
}
