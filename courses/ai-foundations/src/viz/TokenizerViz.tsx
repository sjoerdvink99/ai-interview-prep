import { useMemo, useState } from 'react'
import { learnMerges, tokenize } from '../lib/language'
import { ControlLabel, Figure, Readout, Slider } from '@core/viz/Figure'

const TRAINING_TEXT =
  'the lower tower is lower than the newer tower and the newest tower is taller than the tallest flower in the town the slower mower is newer than the slowest mower in the town'
const MERGES = learnMerges(TRAINING_TEXT, 40)
const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)']

export function TokenizerViz() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('the newest flower is taller')
  const merges = useMemo(() => MERGES.slice(0, count), [count])
  const tokens = tokenize(text, merges)

  return (
    <Figure
      caption="Each colored box is one token, and a dot marks the space before a word. The tokenizer learned its merges from a short text about towers. Move the slider to apply them one by one, and type your own text to see how it is cut."
      controls={
        <>
          <Slider label="\text{merges}" value={count} onChange={setCount} min={0} max={MERGES.length} step={1} digits={0} />
          <Readout label="\text{characters}" value={tokenize(text, []).length} />
          <Readout label="\text{tokens}" value={tokens.length} color="var(--c1)" />
          <ControlLabel>Latest merges</ControlLabel>
          <div className="token-row">
            {count === 0 && <span className="muted">none yet, every character is a token</span>}
            {merges.slice(-4).map(([left, right]) => (
              <code key={left + right}>{`${left} + ${right} → ${left}${right}`}</code>
            ))}
          </div>
        </>
      }
    >
      <div className="figure-stack">
        <input
          className="search"
          value={text}
          maxLength={80}
          aria-label="Text to cut into tokens"
          onChange={(e) => setText(e.target.value)}
        />
        <div className="token-row">
          {tokens.map((token, i) => (
            <span key={i} className="token" style={{ '--tint': COLORS[i % COLORS.length] } as React.CSSProperties}>
              {token}
            </span>
          ))}
        </div>
      </div>
    </Figure>
  )
}
