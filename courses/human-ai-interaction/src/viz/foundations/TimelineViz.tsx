import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Figure } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const EVENTS = [
  {
    year: 1960,
    side: 'help',
    name: 'Man-computer symbiosis',
    text: 'Licklider wants people and computers to think together. People set the goals. Machines do the routine work.',
  },
  {
    year: 1962,
    side: 'help',
    name: 'Augmenting human intellect',
    text: 'Engelbart wants computers to raise what people can understand. His lab goes on to build the mouse and shared documents.',
  },
  {
    year: 1966,
    side: 'replace',
    name: 'ELIZA',
    text: 'Weizenbaum writes a program that plays a therapist. It understands nothing, and people talk to it anyway.',
  },
  {
    year: 1978,
    side: 'replace',
    name: 'Ladder of automation',
    text: 'Sheridan and Verplank describe ten steps from full human control to full machine control.',
  },
  {
    year: 1985,
    side: 'help',
    name: 'Direct manipulation',
    text: 'Hutchins, Hollan and Norman explain why dragging a file feels better than typing a command.',
  },
  {
    year: 1997,
    side: 'replace',
    name: 'Interface agents',
    text: 'Maes defends software that acts for you. Shneiderman argues that people should stay in control.',
  },
  {
    year: 1999,
    side: 'help',
    name: 'Mixed initiative',
    text: 'Horvitz combines both sides. The system acts, asks or waits, depending on how sure it is.',
  },
  {
    year: 2019,
    side: 'help',
    name: 'Agency plus automation',
    text: 'Heer shows systems that suggest actions, while people review and change them.',
  },
  {
    year: 2022,
    side: 'replace',
    name: 'ChatGPT',
    text: 'A language model becomes a product for everyone. Many tasks can now be handed over in one sentence.',
  },
] as const

const x = (year: number) => 18 + ((year - 1958) / 68) * 324

export function TimelineViz() {
  const [selected, setSelected] = useState(0)
  const event = EVENTS[selected]
  return (
    <Figure
      caption="Nine moments in the history of the field. The two rows are a simplification, because most work mixes both ideas."
      controls={<Detail title={`${event.year}. ${event.name}`} text={event.text} />}
    >
      <svg viewBox="0 0 360 200" role="group" aria-label="Timeline from 1960 to 2022">
        {(['help', 'replace'] as const).map((side, row) => (
          <g key={side}>
            <text className="viz-text" x={18} y={30 + row * 90} fill={side === 'help' ? C.violet : C.aqua} fontWeight={650}>
              {side === 'help' ? 'Help people think' : 'Do the work for people'}
            </text>
            <line x1={18} x2={342} y1={62 + row * 90} y2={62 + row * 90} stroke={C.faint} strokeWidth={2} />
          </g>
        ))}
        {EVENTS.map(({ year, side, name }, i) => {
          const y = side === 'help' ? 62 : 152
          const here = i === selected
          return (
            <g
              key={name}
              role="button"
              tabIndex={0}
              aria-pressed={here}
              aria-label={`${year}, ${name}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => e.key === 'Enter' && setSelected(i)}
            >
              <circle cx={x(year)} cy={y} r={15} fill="transparent" />
              <circle
                cx={x(year)}
                cy={y}
                r={here ? 9 : 6}
                fill={side === 'help' ? C.violet : C.aqua}
                stroke="var(--surface)"
                strokeWidth={2}
              />
              {here && (
                <text className="viz-text" x={x(year)} y={y + 24} textAnchor="middle" fill={C.ink} fontWeight={650}>
                  {year}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
