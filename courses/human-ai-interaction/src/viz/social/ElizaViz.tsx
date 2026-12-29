import { useState } from 'react'
import { Figure, Readout, Toggle } from '@core/viz/Figure'
import { answer, RULES } from '../../lib/eliza'

const FIRST = 'I feel tired because of my work'

export function ElizaViz() {
  const [input, setInput] = useState('')
  const [talk, setTalk] = useState([FIRST])
  const [open, setOpen] = useState(false)
  const last = answer(talk[talk.length - 1])
  return (
    <Figure
      caption="A small copy of the idea of ELIZA with six rules of our own. The original of 1966 had more rules and worked in the same way."
      controls={
        <>
          <Toggle label="Show how it works" checked={open} onChange={setOpen} />
          {open && (
            <>
              <Readout label="rule used" value={last.rule} />
              <ol className="plan">
                {RULES.map(({ name }) => (
                  <li key={name} style={{ borderColor: name === last.rule ? 'var(--accent)' : undefined }}>
                    {name}
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <div className="chat" style={{ minHeight: 230 }} aria-live="polite">
          {talk.slice(-3).map((text, i) => (
            <div key={`${talk.length}-${i}`} style={{ display: 'contents' }}>
              <div className="chat-turn chat-you">
                <p>{text}</p>
              </div>
              <div className="chat-turn">
                <p>{answer(text).reply}</p>
              </div>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!input.trim()) return
            setTalk([...talk, input])
            setInput('')
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            className="text-field"
            aria-label="Your message"
            placeholder="My sister is angry with me"
            maxLength={120}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="button">Send</button>
        </form>
      </div>
    </Figure>
  )
}
