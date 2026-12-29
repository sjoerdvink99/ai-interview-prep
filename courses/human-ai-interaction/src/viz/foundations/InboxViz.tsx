import { useState } from 'react'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { actionsByHand, actionsWithAgent, INBOX, mistakes } from '../../lib/inbox'

type Mode = 'hand' | 'agent'
const START: Record<Mode, boolean[]> = {
  hand: INBOX.map(() => true),
  agent: INBOX.map(({ agentKeeps }) => agentKeeps),
}

export function InboxViz() {
  const [mode, setMode] = useState<Mode>('hand')
  const [kept, setKept] = useState(START.hand)
  const [shown, setShown] = useState(false)
  const switchTo = (next: Mode) => {
    setMode(next)
    setKept(START[next])
    setShown(false)
  }
  const fixed = kept.filter((value, i) => value !== START.agent[i]).length
  const actions = mode === 'hand' ? actionsByHand(INBOX) : actionsWithAgent(INBOX.length, fixed)
  return (
    <Figure
      caption="An invented inbox. By hand, you decide on every message. With the agent, you press one button, and then you still have to look for its mistakes."
      controls={
        <>
          <Segmented
            options={[
              { value: 'hand', label: 'By hand' },
              { value: 'agent', label: 'Agent did it' },
            ]}
            value={mode}
            onChange={switchTo}
          />
          <p className="note">
            {mode === 'hand'
              ? 'Click a message to throw it away or keep it.'
              : 'The agent has sorted everything. Click a message to undo its choice.'}
          </p>
          <Divider />
          <Readout label="decisions if you check all" value={actions} />
          <Readout label="mistakes left" value={shown ? mistakes(kept) : '?'} color={shown && mistakes(kept) === 0 ? C.aqua : C.rose} />
          <button className="button" onClick={() => setShown(true)}>
            Show mistakes
          </button>
        </>
      }
    >
      <div className="choices" style={{ width: '100%' }}>
        {INBOX.map(({ subject, keep }, i) => {
          const wrong = shown && kept[i] !== keep
          return (
            <button
              key={subject}
              aria-pressed={kept[i]}
              onClick={() => setKept(kept.map((value, j) => (j === i ? !value : value)))}
              style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderColor: wrong ? C.rose : undefined }}
            >
              <span style={{ textDecoration: kept[i] ? undefined : 'line-through' }}>{subject}</span>
              <span style={{ color: wrong ? C.rose : C.muted }}>{wrong ? 'mistake' : kept[i] ? 'keep' : 'trash'}</span>
            </button>
          )
        })}
      </div>
    </Figure>
  )
}
