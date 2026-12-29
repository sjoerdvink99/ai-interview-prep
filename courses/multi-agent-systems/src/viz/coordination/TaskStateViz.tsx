import { useState } from 'react'
import { ControlLabel, Divider, Figure } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Link, Text } from '@core/viz/drawing'

const STATES = {
  submitted: { x: 62, y: 30, color: C.violet, text: 'The other agent has received the task and has not started yet.' },
  working: { x: 180, y: 100, color: C.blue, text: 'The other agent is busy. You can wait, ask for the status, or receive updates.' },
  'input required': { x: 62, y: 170, color: C.amber, text: 'The agent has a question. It waits until you answer.' },
  'sign-in required': { x: 180, y: 206, color: C.amber, text: 'The agent needs permission for something. It waits until you sign in.' },
  completed: { x: 300, y: 52, color: C.aqua, text: 'Done. The results come back as artifacts, such as a file or a table.' },
  failed: { x: 300, y: 100, color: C.rose, text: 'It went wrong. This task is over, so a new try is a new task.' },
  canceled: { x: 300, y: 148, color: C.muted, text: 'You stopped it. This task is over.' },
  rejected: { x: 300, y: 14, color: C.rose, text: 'The agent said no. This task is over, so you ask someone else.' },
} as const

type State = keyof typeof STATES

const MOVES: Record<State, readonly { label: string; to: State }[]> = {
  submitted: [
    { label: 'Agent starts', to: 'working' },
    { label: 'Agent refuses', to: 'rejected' },
  ],
  working: [
    { label: 'Agent has a question', to: 'input required' },
    { label: 'Agent needs a sign-in', to: 'sign-in required' },
    { label: 'Agent finishes', to: 'completed' },
    { label: 'Something breaks', to: 'failed' },
    { label: 'You cancel', to: 'canceled' },
  ],
  'input required': [{ label: 'You answer', to: 'working' }],
  'sign-in required': [{ label: 'You sign in', to: 'working' }],
  completed: [],
  failed: [],
  canceled: [],
  rejected: [],
}

const HALF = 51
const NAMES = Object.keys(STATES) as State[]

function ends(from: State, to: State) {
  const [a, b] = [STATES[from], STATES[to]]
  if (Math.abs(b.x - a.x) < HALF) {
    const down = b.y > a.y
    return [
      [a.x + (down ? -8 : 8), a.y + (down ? 13 : -13)],
      [b.x + (down ? -8 : 8), b.y + (down ? -13 : 13)],
    ] as const
  }
  const right = b.x > a.x
  const offset = from === 'working' ? -4 : 4
  return [
    [a.x + (right ? HALF : -HALF), a.y + offset],
    [b.x + (right ? -HALF : HALF), b.y + offset],
  ] as const
}

export function TaskStateViz() {
  const [state, setState] = useState<State>('submitted')
  const next = MOVES[state].map(({ to }) => to)
  return (
    <Figure
      caption="The life of one task in the A2A protocol, version 1.0. The arrows show the usual path. The four states on the right are final."
      controls={
        <>
          <ControlLabel>What happens next?</ControlLabel>
          {MOVES[state].map(({ label, to }) => (
            <button key={label} className="button" onClick={() => setState(to)}>
              {label}
            </button>
          ))}
          {!next.length && (
            <button className="button primary" onClick={() => setState('submitted')}>
              Send a new task
            </button>
          )}
          <Divider />
          <p style={{ margin: 0 }} aria-live="polite">
            <strong>{state}.</strong> {STATES[state].text}
          </p>
        </>
      }
    >
      <svg viewBox="0 0 360 224" role="img" aria-label={`The task is ${state}`}>
        {NAMES.flatMap((from) =>
          MOVES[from].map(({ to }) => {
            const [start, end] = ends(from, to)
            const live = from === state
            return <Link key={`${from}${to}`} from={start} to={end} color={live ? C.ink : C.faint} width={live ? 2 : 1.5} />
          }),
        )}
        {NAMES.map((name) => {
          const { x, y, color } = STATES[name]
          const here = name === state
          return (
            <g key={name}>
              <rect
                x={x - HALF}
                y={y - 13}
                width={2 * HALF}
                height={26}
                rx={13}
                fill={here ? color : 'var(--surface)'}
                stroke={color}
                strokeWidth={here ? 3 : 1.5}
                strokeOpacity={here || next.includes(name) ? 1 : 0.5}
              />
              <Text x={x} y={y + 4} color={here ? 'var(--surface)' : C.ink} bold={here}>
                {name}
              </Text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
