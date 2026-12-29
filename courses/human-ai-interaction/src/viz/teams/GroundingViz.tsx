import { useState } from 'react'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

interface Turn {
  who: 'you' | 'agent'
  text: string
  shared?: string
}

const TALKS = {
  silent: [
    { who: 'you', text: 'Book a table for Friday with the team.' },
    { who: 'agent', text: 'Done.' },
    { who: 'you', text: 'For which Friday?' },
    { who: 'agent', text: 'Tomorrow, 8 people, 6 pm.', shared: 'You learn what it understood, after the booking' },
    { who: 'you', text: 'No! Next Friday. And there are 5 of us.', shared: 'It learns what you meant' },
    { who: 'agent', text: 'I will cancel and book again.' },
  ],
  checking: [
    { who: 'you', text: 'Book a table for Friday with the team.' },
    {
      who: 'agent',
      text: 'Next Friday the 14th, for you and the 4 people in your team?',
      shared: 'You see what it understood, before anything happens',
    },
    { who: 'you', text: 'Yes, at 7.', shared: 'Date, people and time are agreed' },
    { who: 'agent', text: 'Booked. Friday the 14th, 7 pm, 5 people.', shared: 'Both know that it is done' },
  ],
} as const satisfies Record<string, readonly Turn[]>

type Talk = keyof typeof TALKS

export function GroundingViz() {
  const [talk, setTalk] = useState<Talk>('silent')
  const [step, setStep] = useState(1)
  const turns: readonly Turn[] = TALKS[talk]
  const shown = turns.slice(0, step)
  const last = step === turns.length
  return (
    <Figure
      caption="An invented conversation in two versions. Under a message you see what it adds to the common ground."
      controls={
        <>
          <Segmented
            options={[
              { value: 'silent', label: 'It just acts' },
              { value: 'checking', label: 'It shows its reading' },
            ]}
            value={talk}
            onChange={(next) => {
              setTalk(next)
              setStep(1)
            }}
          />
          <button className="button" onClick={() => setStep(last ? 1 : step + 1)}>
            {last ? 'Start again' : 'Next message'}
          </button>
          <Readout label="messages" value={`${step} of ${turns.length}`} />
          <Readout
            label="wrong bookings"
            value={talk === 'silent' && step > 1 ? 1 : 0}
            color={talk === 'silent' && step > 1 ? C.rose : C.aqua}
          />
        </>
      }
    >
      <div className="chat" aria-live="polite">
        {shown.map(({ who, text, shared }) => (
          <div key={text} className={`chat-turn chat-${who}`}>
            <p>{text}</p>
            {shared && <small>{shared}</small>}
          </div>
        ))}
      </div>
    </Figure>
  )
}
