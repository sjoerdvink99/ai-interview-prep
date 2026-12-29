import { useState } from 'react'
import { Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Link, Text } from '@core/viz/drawing'

const SYSTEMS = {
  search: {
    label: 'ADAS',
    editable: ['task'],
    text: 'A fixed meta agent writes better and better task agents. The meta agent itself never changes.',
  },
  dgm: {
    label: 'Darwin Gödel',
    editable: ['task', 'modify'],
    text: 'One coding agent does the tasks and edits itself. The instructions for choosing what to edit are fixed by people.',
  },
  hyper: {
    label: 'Hyperagent',
    editable: ['task', 'modify', 'propose'],
    text: 'The task agent and the meta agent are one program, and all of it can be edited.',
  },
} as const

const BOXES = [
  { id: 'propose', title: 'Decide what to change', y: 14 },
  { id: 'modify', title: 'Make the change', y: 84 },
  { id: 'task', title: 'Do the task', y: 154 },
  { id: 'test', title: 'Test and select', y: 224 },
] as const

type System = keyof typeof SYSTEMS

export function EditableViz() {
  const [system, setSystem] = useState<System>('search')
  const { editable, text } = SYSTEMS[system]
  return (
    <Figure
      caption="Which parts can the system rewrite? This is a simplification of the three designs."
      controls={
        <>
          <Segmented
            options={(Object.keys(SYSTEMS) as System[]).map((value) => ({ value, label: SYSTEMS[value].label }))}
            value={system}
            onChange={setSystem}
          />
          <p className="note">{text}</p>
        </>
      }
    >
      <svg viewBox="0 0 360 280" role="img" aria-label={text}>
        {BOXES.map(({ id, title, y }, i) => {
          const open = (editable as readonly string[]).includes(id)
          return (
            <g key={id}>
              <rect
                x={60}
                y={y}
                width={240}
                height={44}
                rx={10}
                fill="var(--surface)"
                stroke={open ? C.aqua : C.faint}
                strokeWidth={open ? 2.5 : 1.5}
              />
              <Text x={76} y={y + 27} anchor="start" color={C.ink} bold>
                {title}
              </Text>
              <Text x={286} y={y + 27} anchor="end" color={open ? C.aqua : C.muted} bold={open}>
                {open ? 'editable' : 'fixed'}
              </Text>
              {i < BOXES.length - 1 && <Link from={[180, y + 46]} to={[180, y + 68]} />}
            </g>
          )
        })}
        <path d="M58 246H28V36H50" fill="none" stroke={C.muted} strokeWidth={2} />
        <path d="M58 36l-9-4.5v9z" fill={C.muted} />
      </svg>
    </Figure>
  )
}
