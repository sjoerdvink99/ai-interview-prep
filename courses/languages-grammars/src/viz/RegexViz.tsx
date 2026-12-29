import { useMemo, useState } from 'react'
import { accepts, layered, move, parseRegex, run, thompson } from '../lib/automata'
import { Figure, Segmented } from '@core/viz/Figure'
import { Machine } from './Machine'
import { Stepper } from './Stepper'
import { Tape } from './Tape'

const PRESETS = ['(a|b)*abb', 'a*b*', '(ab)*', 'a(a|b)*a|a', '(0|1)*00']

export function RegexViz() {
  const [re, setRe] = useState('(a|b)*abb')
  const [tests, setTests] = useState('abb\naabb\nabab\nbabb\nab')
  const [pick, setPick] = useState(0)
  const [step, setStep] = useState(0)
  const built = useMemo(() => {
    try {
      const nfa = thompson(parseRegex(re))
      return { nfa, pos: layered(nfa, 640, 230), error: undefined }
    } catch (e) {
      return { nfa: undefined, pos: {}, error: (e as Error).message }
    }
  }, [re])
  const lines = tests.split('\n').map((l) => l.trim())
  const w = lines[pick] ?? ''
  const nfa = built.nfa
  const sets = nfa ? run(nfa, w) : []
  const k = Math.min(step, w.length)
  return (
    <Figure
      caption="Type a regular expression. Thompson's construction turns it into an NFA, where ε-arrows glue the pieces together. Click a test string to trace it through the NFA."
      controls={
        <>
          <div>
            <span className="field-label">Regex R</span>
            <input className="field" value={re} onChange={(e) => (setRe(e.target.value), setStep(0))} />
          </div>
          <Segmented options={PRESETS} value={PRESETS.includes(re) ? re : ''} onChange={(v) => (setRe(v), setStep(0))} />
          {built.error && <div className="error-text">{built.error}</div>}
          <div>
            <span className="field-label">Test strings</span>
            <textarea className="field" value={tests} onChange={(e) => setTests(e.target.value)} rows={5} />
          </div>
          <div className="token-chips">
            {nfa &&
              lines.map((l, i) => {
                const ok = accepts(nfa, l)
                return (
                  <button
                    key={i}
                    className="token"
                    onClick={() => (setPick(i), setStep(0))}
                    style={
                      {
                        '--tc': ok ? 'var(--ok)' : 'var(--bad)',
                        outline: i === pick ? '2px solid var(--active)' : undefined,
                      } as React.CSSProperties
                    }
                  >
                    {l || 'ε'}
                    <small>{ok ? '∈ L(R)' : '∉ L(R)'}</small>
                  </button>
                )
              })}
          </div>
        </>
      }
    >
      {nfa && (
        <div className="figure-stack">
          <Machine
            {...nfa}
            pos={built.pos}
            width={640}
            height={230}
            r={13}
            active={[...(sets[k] ?? [])]}
            hot={
              k > 0
                ? nfa.edges.filter(
                    (e) => sets[k - 1].has(e.from) && e.label === w[k - 1] && move(nfa, new Set([e.from]), w[k - 1]).has(e.to),
                  )
                : []
            }
          />
          <Tape symbols={[...w]} head={k} tone={k === w.length ? (accepts(nfa, w) ? 'ok' : 'bad') : undefined} />
          <Stepper step={k} max={w.length} onChange={setStep} />
        </div>
      )}
    </Figure>
  )
}
