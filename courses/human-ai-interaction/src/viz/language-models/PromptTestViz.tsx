import { useState } from 'react'
import { Choices } from '@core/viz/Choices'
import { Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { range } from '@core/lib/math'
import { CASES, passes, passRate, PROMPTS } from '../../lib/prompts'
import { percent } from '../parts'

const ALL = range(CASES.length)

export function PromptTestViz() {
  const [prompt, setPrompt] = useState(0)
  const [tried, setTried] = useState<number[]>([0])
  const rate = passRate(prompt, tried)
  const next = ALL.find((i) => !tried.includes(i))
  return (
    <Figure
      caption="Four versions of a prompt and six invented messages. Most people test on one or two and stop."
      controls={
        <>
          <Choices
            options={PROMPTS.map(({ label }, i) => ({ value: String(i), label }))}
            value={String(prompt)}
            onChange={(value) => setPrompt(Number(value))}
          />
          <Divider />
          <Readout label="passed, of those you tried" value={percent(rate)} color={rate === 1 ? C.aqua : C.rose} />
          <Readout label="messages tried" value={`${tried.length} of ${CASES.length}`} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="button" disabled={next === undefined} onClick={() => next !== undefined && setTried([...tried, next])}>
              Try another message
            </button>
            <button className="button" onClick={() => setTried([0])}>
              Reset
            </button>
          </div>
        </>
      }
    >
      <ol className="plan">
        {CASES.map(({ name }, i) => {
          const known = tried.includes(i)
          const ok = passes(prompt, i)
          return (
            <li key={name} style={{ opacity: known ? 1 : 0.45 }}>
              <span>{name}</span>
              <strong style={{ color: known ? (ok ? C.aqua : C.rose) : C.muted }}>{known ? (ok ? 'good' : 'bad') : 'not tried'}</strong>
            </li>
          )
        })}
      </ol>
    </Figure>
  )
}
