import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const RULES = [
  { name: 'double it', apply: (x: number) => 2 * x },
  { name: 'add 2', apply: (x: number) => x + 2 },
  { name: 'square it', apply: (x: number) => x * x },
  { name: 'copy it', apply: (x: number) => x },
  { name: 'add 4', apply: (x: number) => x + 4 },
]
const EXAMPLES = [
  [2, 4],
  [4, 8],
  [3, 6],
]
const SLIP = 0.03
const QUESTION = 5

export function InContextViz() {
  const [shown, setShown] = useState([false, false, false])
  const examples = EXAMPLES.filter((_, i) => shown[i])
  const scores = RULES.map(({ apply }) => examples.reduce((p, [x, y]) => p * (apply(x) === y ? 1 - SLIP : SLIP), 1))
  const total = scores.reduce((sum, s) => sum + s, 0)
  const belief = scores.map((s) => s / total)
  const answers = new Map<number, number>()
  RULES.forEach(({ apply }, i) => answers.set(apply(QUESTION), (answers.get(apply(QUESTION)) ?? 0) + belief[i]))
  const [answer, share] = [...answers].reduce((a, b) => (b[1] > a[1] ? b : a))

  return (
    <Figure
      caption="A toy reader that knows five rules. The prompt never names the rule. Each example rules some of them out. The bars show how much the reader believes in each rule after the examples you switched on. A small chance of a typo is included."
      controls={
        <>
          <ControlLabel>Examples in the prompt</ControlLabel>
          <div className="chip-row">
            {EXAMPLES.map(([x, y], i) => (
              <button key={x} className="chip" aria-pressed={shown[i]} onClick={() => setShown(shown.map((on, j) => (i === j ? !on : on)))}>
                {x} → {y}
              </button>
            ))}
          </div>
          <Readout label={`\\text{best answer for ${QUESTION}}`} value={examples.length ? answer : '?'} color={C.blue} />
          <Readout label="\text{how sure}" value={`${Math.round(share * 100)}%`} />
        </>
      }
    >
      <div className="figure-stack">
        <p className="sample-text">
          Prompt:{' '}
          <mark>
            {examples.map(([x, y]) => `${x} → ${y},  `)}
            {QUESTION} → ?
          </mark>
        </p>
        <Bars title="belief in each rule" values={belief} labels={RULES.map(({ name }) => name)} height={220} />
      </div>
    </Figure>
  )
}
