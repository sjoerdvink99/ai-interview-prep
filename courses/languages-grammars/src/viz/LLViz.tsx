import { useState } from 'react'
import { END, ll1Table, llTrace, parseGrammar, showRhs, tokenize } from '../lib/grammar'
import { Figure, Segmented } from '@core/viz/Figure'
import { GRAMMARS } from './grammars'
import { Stepper } from './Stepper'
import { Tape } from './Tape'

export function LLViz() {
  const [which, setWhich] = useState<'ll' | 'lr'>('ll')
  const [input, setInput] = useState('id + id * id')
  const [step, setStep] = useState(0)
  const g = parseGrammar(GRAMMARS[which])
  const table = ll1Table(g)
  const tokens = tokenize(g, input)
  const steps = llTrace(g, tokens)
  const k = Math.min(step, steps.length - 1)
  const s = steps[k]
  const cols = [...g.terminals, END]
  const conflicts = g.nonterminals.some((a) => cols.some((t) => (table[a][t]?.length ?? 0) > 1))
  return (
    <Figure
      caption="A table-driven LL(1) parser. The stack holds what we still expect to see. If the top is a nonterminal, look up M[top, next token] to predict a production. If it is a terminal, match it. Switch to the left-recursive grammar to see the table break."
      controls={
        <>
          <Segmented
            options={
              [
                { value: 'll', label: 'LL(1) grammar' },
                { value: 'lr', label: 'left-recursive' },
              ] as { value: 'll' | 'lr'; label: string }[]
            }
            value={which}
            onChange={(w) => (setWhich(w), setStep(0))}
          />
          <input className="field" value={input} onChange={(e) => (setInput(e.target.value), setStep(0))} />
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <div>
              <div className="panel-title">Stack</div>
              <div className="stack">
                {s.stack.map((x, i) => (
                  <span key={i} className={g.nonterminals.includes(x) ? 'sym-nt' : 'sym-t'}>
                    {x}
                  </span>
                ))}
              </div>
            </div>
            <div className="formula mono" style={{ flex: 1 }}>
              {s.action}
            </div>
          </div>
          {s.status && <span className={`verdict ${s.status === 'accept' ? 'ok' : 'bad'}`}>{s.status}</span>}
        </>
      }
    >
      <div className="figure-stack">
        <div className="table-scroll">
          <table className="grid-table">
            <thead>
              <tr>
                <th>M</th>
                {cols.map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {g.nonterminals.map((a) => (
                <tr key={a}>
                  <th className="sym-nt">{a}</th>
                  {cols.map((t) => {
                    const ps = table[a][t] ?? []
                    const on = s.cell?.[0] === a && s.cell?.[1] === t
                    return (
                      <td key={t} className={on ? 'is-active' : ps.length > 1 ? 'is-bad' : ''}>
                        {ps.map((p, i) => (
                          <div key={i}>→ {showRhs(p.rhs)}</div>
                        ))}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {conflicts && (
          <div className="error-text">
            Conflict: some cells hold two productions, so one token of lookahead cannot decide. This grammar is not LL(1).
          </div>
        )}
        <Tape symbols={tokens} head={s.pos} tone={s.status === 'accept' ? 'ok' : s.status === 'error' ? 'bad' : undefined} />
        <Stepper step={k} max={steps.length - 1} onChange={setStep} />
      </div>
    </Figure>
  )
}
