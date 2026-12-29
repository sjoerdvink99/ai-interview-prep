import { useState } from 'react'
import { earley, parseGrammar } from '../lib/grammar'
import { Figure, Segmented } from '@core/viz/Figure'
import { GrammarView } from './GrammarView'

const GRAMMAR = parseGrammar(`Spec -> { "mark" : Mark , "x" : Field , "y" : Field Rest
Rest -> } | , "color" : Field }
Mark -> "bar" | "line" | "point"
Field -> "year" | "citations" | "venue"`)

const VOCAB = [
  'Sure!',
  'Here',
  '```json',
  '{',
  '}',
  ':',
  ',',
  '"mark"',
  '"x"',
  '"y"',
  '"color"',
  '"bar"',
  '"line"',
  '"point"',
  '"pie"',
  '"year"',
  '"citations"',
  '"venue"',
  '"title"',
]

function logits(prefix: string[]) {
  const step = prefix.length
  const last = prefix[prefix.length - 1]
  return VOCAB.map((t, i) => {
    let seed = (step * 7919 + i * 104729) % 2147483647
    seed = (seed * 16807) % 2147483647
    let z = (seed / 2147483647) * 2
    if (t === 'Sure!' && step === 0) z = 4
    if (t === '"pie"' && last === ':' && prefix[prefix.length - 2] === '"mark"') z = 3.6
    if (t === '"title"' && last === ':') z = 3.2
    if (t === '"color"' && last === ',') z = 2.4
    return z
  })
}

export function ConstrainedViz() {
  const [out, setOut] = useState<string[]>([])
  const [mode, setMode] = useState<'constrained' | 'free'>('constrained')
  const state = earley(GRAMMAR, out)
  const allowed = new Set(state.alive ? state.allowed : [])
  const z = logits(out)
  const masked = z.map((v, i) => (mode === 'free' || allowed.has(VOCAB[i]) ? v : -Infinity))
  const m = Math.max(...masked.filter(Number.isFinite), 0)
  const e = masked.map((v) => (Number.isFinite(v) ? Math.exp(v - m) : 0))
  const Z = e.reduce((a, b) => a + b, 0) || 1
  const p = e.map((x) => x / Z)
  const best = p.indexOf(Math.max(...p))
  const canStep = state.alive && (mode === 'free' || allowed.size > 0) && out.length < 30
  return (
    <Figure
      caption="A language model proposes a score for every token, and the grammar decides which ones are legal next. An Earley parser over the prefix computes allowed(w). Masked tokens get probability 0. Switch to unconstrained decoding to see the model drift off-format."
      controls={
        <>
          <Segmented
            options={
              [
                { value: 'constrained', label: 'grammar-constrained' },
                { value: 'free', label: 'unconstrained' },
              ] as { value: 'constrained' | 'free'; label: string }[]
            }
            value={mode}
            onChange={(v) => (setMode(v), setOut([]))}
          />
          <div className="row">
            <button className="button primary" disabled={!canStep} onClick={() => setOut([...out, VOCAB[best]])}>
              Greedy step
            </button>
            <button className="button" onClick={() => setOut(out.slice(0, -1))} disabled={!out.length}>
              Undo
            </button>
            <button className="button" onClick={() => setOut([])}>
              Reset
            </button>
          </div>
          {!state.alive && <span className="verdict bad">prefix is no longer valid: no completion can parse</span>}
          {state.alive && state.complete && <span className="verdict ok">complete: w ∈ L(G), can stop</span>}
        </>
      }
    >
      <div className="figure-stack">
        <GrammarView g={GRAMMAR} />
        <div className="sentential mono" style={{ fontSize: 14 }}>
          {out.map((t, i) => (
            <span key={i} className={!earley(GRAMMAR, out.slice(0, i + 1)).alive ? 'error-text' : 'sym-t'}>
              {t}
            </span>
          ))}
          <span className="caret">▍</span>
        </div>
        <div className="panel-title">allowed(w) = {state.alive ? `{ ${[...allowed].join(', ')} }` : '∅'}</div>
        <div className="figure-stack" style={{ gap: 4 }}>
          {VOCAB.map((t, i) => {
            const off = mode === 'constrained' && !allowed.has(t)
            return (
              <button
                key={t}
                className={`logit-bar ${off ? 'is-masked' : ''}`}
                disabled={off || !state.alive}
                onClick={() => setOut([...out, t])}
                style={{ outline: i === best && canStep ? '1.5px solid var(--active)' : undefined, borderRadius: 4 }}
              >
                <span>{t}</span>
                <span>
                  <i style={{ width: `${(off ? Math.exp(z[i] - Math.max(...z)) * 0.3 : p[i]) * 100}%` }} />
                </span>
                <span>{off ? '0' : p[i].toFixed(2)}</span>
              </button>
            )
          })}
        </div>
      </div>
    </Figure>
  )
}
