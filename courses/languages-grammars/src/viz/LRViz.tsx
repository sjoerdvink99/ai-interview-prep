import { useState } from 'react'
import { lrTrace, parseGrammar, showItem, showProd, tokenize, withEnd } from '../lib/grammar'
import { Figure } from '@core/viz/Figure'
import { GRAMMARS } from './grammars'
import { Stepper } from './Stepper'
import { Tape } from './Tape'
import { TreeView } from './TreeView'

export function LRViz() {
  const [input, setInput] = useState('id * ( id + id )')
  const [step, setStep] = useState(0)
  const g = parseGrammar(GRAMMARS.lr)
  const tokens = tokenize(g, input)
  const { table, steps, tree } = lrTrace(g, tokens)
  const k = Math.min(step, steps.length - 1)
  const s = steps[k]
  const top = s.states[s.states.length - 1]
  const a = withEnd(tokens)[s.pos]
  return (
    <Figure
      caption="Shift–reduce parsing builds the tree bottom-up. Shift moves a token onto the stack. Reduce replaces a handle (the right-hand side of a production on top of the stack) with its left-hand side. The state on top, a set of LR items, says which to do."
      controls={
        <>
          <input className="field" value={input} onChange={(e) => (setInput(e.target.value), setStep(0))} />
          <div className="panel-title">Items in state {top}</div>
          <div className="grammar-view mono" style={{ fontSize: 13 }}>
            {table.states[top].map((it, i) => (
              <div key={i}>{showItem(table.prods, it)}</div>
            ))}
          </div>
          <div className="formula mono">{s.action}</div>
          {s.status && <span className={`verdict ${s.status === 'accept' ? 'ok' : 'bad'}`}>{s.status}</span>}
        </>
      }
    >
      <div className="figure-stack">
        <div>
          <div className="panel-title">Stack (state / symbol)</div>
          <div className="lr-stack">
            {s.states.map((st, i) => (
              <span key={i}>
                {i > 0 && <b className={g.nonterminals.includes(s.symbols[i - 1]) ? 'sym-nt' : 'sym-t'}>{s.symbols[i - 1]}</b>}
                <i>{st}</i>
              </span>
            ))}
          </div>
        </div>
        <Tape symbols={tokens} head={s.pos} tone={s.status === 'accept' ? 'ok' : s.status === 'error' ? 'bad' : undefined} />
        <div className="table-scroll">
          <table className="grid-table">
            <thead>
              <tr>
                <th aria-label="Parser" />
                <th colSpan={table.terminals.length}>ACTION (by next token)</th>
                <th colSpan={table.nonterminals.length}>GOTO (after a reduce)</th>
              </tr>
              <tr>
                <th>state</th>
                {table.terminals.map((t) => (
                  <th key={t}>{t}</th>
                ))}
                {table.nonterminals.map((n) => (
                  <th key={n} className="sym-nt">
                    {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.states.map((_, i) => (
                <tr key={i} className={i === top ? 'is-active' : ''}>
                  <th>{i}</th>
                  {table.terminals.map((t) => (
                    <td key={t} className={i === top && t === a ? 'is-active' : (table.action[i][t]?.length ?? 0) > 1 ? 'is-bad' : ''}>
                      {table.action[i][t]?.join('/')}
                    </td>
                  ))}
                  {table.nonterminals.map((n) => (
                    <td key={n}>{table.goto[i]?.[n]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="muted mono" style={{ fontSize: 12.5 }}>
          {table.prods.slice(1).map((p, i) => (
            <span key={i} style={{ marginRight: 14 }}>
              r{i + 1}: {showProd(p)}
            </span>
          ))}
        </div>
        <Stepper step={k} max={steps.length - 1} onChange={setStep} />
        {s.status === 'accept' && tree && <TreeView tree={tree} levelGap={40} />}
      </div>
    </Figure>
  )
}
