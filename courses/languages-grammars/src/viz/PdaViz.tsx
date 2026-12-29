import { useState } from 'react'
import { pdaRun, ruleLabel, type Pda, type PdaRule } from '../lib/pda'
import { Figure, Segmented } from '@core/viz/Figure'
import { Machine } from './Machine'
import { Stepper } from './Stepper'
import { Tape } from './Tape'

const r = (from: string, read: string, pop: string, push: string, to: string): PdaRule => ({ from, read, pop, push, to })

const PDAS: Record<string, Pda & { title: string; sample: string }> = {
  anbn: {
    title: 'aⁿbⁿ',
    states: ['p', 'q', 'r', 'f'],
    start: 'p',
    accept: ['f'],
    rules: [
      r('p', 'ε', 'ε', '$', 'q'),
      r('q', 'a', 'ε', 'A', 'q'),
      r('q', 'b', 'A', 'ε', 'r'),
      r('r', 'b', 'A', 'ε', 'r'),
      r('r', 'ε', '$', 'ε', 'f'),
      r('q', 'ε', '$', 'ε', 'f'),
    ],
    pos: { p: [50, 100], q: [170, 100], r: [330, 100], f: [250, 215] },
    sample: 'aaabbb',
  },
  parens: {
    title: 'balanced ( )',
    states: ['p', 'q', 'f'],
    start: 'p',
    accept: ['f'],
    rules: [r('p', 'ε', 'ε', '$', 'q'), r('q', '(', 'ε', '(', 'q'), r('q', ')', '(', 'ε', 'q'), r('q', 'ε', '$', 'ε', 'f')],
    pos: { p: [70, 160], q: [240, 160], f: [410, 160] },
    sample: '(()(()))',
  },
  palindrome: {
    title: 'w wᴿ (guesses the middle)',
    states: ['p', 'q', 'r', 'f'],
    start: 'p',
    accept: ['f'],
    rules: [
      r('p', 'ε', 'ε', '$', 'q'),
      r('q', 'a', 'ε', 'a', 'q'),
      r('q', 'b', 'ε', 'b', 'q'),
      r('q', 'ε', 'ε', 'ε', 'r'),
      r('r', 'a', 'a', 'ε', 'r'),
      r('r', 'b', 'b', 'ε', 'r'),
      r('r', 'ε', '$', 'ε', 'f'),
    ],
    pos: { p: [50, 160], q: [170, 160], r: [300, 160], f: [420, 160] },
    sample: 'abbbba',
  },
}

export function PdaViz() {
  const [key, setKey] = useState('anbn')
  const m = PDAS[key]
  const [input, setInput] = useState(m.sample)
  const [step, setStep] = useState(0)
  const { accepted, path } = pdaRun(m, input)
  const k = Math.min(step, path.length - 1)
  const c = path[k]
  const next = path[k + 1]?.rule
  const done = k === path.length - 1
  return (
    <Figure
      caption="A pushdown automaton is a finite automaton with a stack. An edge labelled “a, X → Y” means: read a, pop X, push Y (ε means nothing). Watch the stack count for you."
      controls={
        <>
          <Segmented
            options={Object.keys(PDAS).map((k) => ({ value: k, label: PDAS[k].title }))}
            value={key}
            onChange={(k) => (setKey(k), setInput(PDAS[k].sample), setStep(0))}
          />
          <input className="field" value={input} onChange={(e) => (setInput(e.target.value.replace(/\s/g, '')), setStep(0))} />
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <div>
              <div className="panel-title">Stack</div>
              <div className="stack">
                {c.stack.map((s, i) => (
                  <span key={i}>{s}</span>
                ))}
              </div>
            </div>
            <div className="mono muted" style={{ fontSize: 13 }}>
              config: ({c.state}, {input.slice(c.pos) || 'ε'}, {[...c.stack].reverse().join('') || 'ε'})
              <br />
              {next ? `next: ${ruleLabel(next)}` : done ? (accepted ? 'accepting' : 'stuck') : ''}
            </div>
          </div>
          {done && (
            <span className={`verdict ${accepted ? 'ok' : 'bad'}`}>
              {accepted ? 'accept' : 'reject: no path reaches f with all input read'}
            </span>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <Machine
          states={m.states}
          start={m.start}
          accept={m.accept}
          pos={m.pos}
          edges={m.rules.map((x) => ({ from: x.from, to: x.to, label: ruleLabel(x) }))}
          active={[c.state]}
          hot={next ? [{ from: next.from, to: next.to, label: '' }] : []}
          width={470}
          height={250}
        />
        <Tape symbols={[...input]} head={c.pos} tone={done ? (accepted ? 'ok' : 'bad') : undefined} />
        <Stepper step={k} max={path.length - 1} onChange={setStep} />
      </div>
    </Figure>
  )
}
