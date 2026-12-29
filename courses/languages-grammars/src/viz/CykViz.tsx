import { useState } from 'react'
import { cyk, parseGrammar, tokenize } from '../lib/grammar'
import { Figure, Segmented } from '@core/viz/Figure'
import { GrammarView } from './GrammarView'
import { GRAMMARS } from './grammars'
import { Stepper } from './Stepper'

export function CykViz() {
  const [which, setWhich] = useState<'cnf' | 'cnfanbn'>('cnf')
  const [input, setInput] = useState('b a a b a')
  const g = parseGrammar(GRAMMARS[which])
  const tokens = tokenize(g, input)
  const { T, order, accepts } = cyk(g, tokens)
  const [step, setStep] = useState(order.length)
  const k = Math.min(step, order.length)
  const filled = new Set(order.slice(0, k).map(([i, j]) => `${i},${j}`))
  const cur = order[k - 1]
  const n = tokens.length
  return (
    <Figure
      caption="CYK fills a triangle bottom-up. Cell T[i, j] holds every nonterminal that can derive the substring from position i to j. A cell is filled by trying every split point and every rule A → B C. The input is in L(G) if S lands in the top cell."
      controls={
        <>
          <Segmented
            options={
              [
                { value: 'cnf', label: 'textbook CNF' },
                { value: 'cnfanbn', label: 'aⁿbⁿ in CNF' },
              ] as { value: 'cnf' | 'cnfanbn'; label: string }[]
            }
            value={which}
            onChange={(w) => (setWhich(w), setInput(w === 'cnf' ? 'b a a b a' : 'a a b b'), setStep(999))}
          />
          <GrammarView g={g} />
          <input className="field" value={input} onChange={(e) => (setInput(e.target.value), setStep(999))} />
          {cur && (
            <div className="formula mono" style={{ textAlign: 'left', fontSize: 12.5 }}>
              T[{cur[0] + 1},{cur[1] + 1}] “{tokens.slice(cur[0], cur[1] + 1).join('')}” ={' '}
              {T[cur[0]][cur[1]].set.length ? `{${T[cur[0]][cur[1]].set.join(', ')}}` : '∅'}
              {Object.entries(T[cur[0]][cur[1]].why).map(([a, w]) => (
                <div key={a}>{w}</div>
              ))}
            </div>
          )}
          {k === order.length && (
            <span className={`verdict ${accepts ? 'ok' : 'bad'}`}>{accepts ? 'S ∈ top cell: accept' : 'S ∉ top cell: reject'}</span>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <div className="cyk" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {Array.from({ length: n }, (_, r) => n - 1 - r).flatMap((len) =>
            Array.from({ length: n }, (_, i) => {
              const j = i + len
              if (j >= n) return null
              const on = filled.has(`${i},${j}`)
              const isCur = cur && cur[0] === i && cur[1] === j
              const set = T[i][j].set
              return (
                <div
                  key={`${len}-${i}`}
                  className={`cyk-cell ${isCur ? 'is-active' : ''} ${on && set.includes(g.start) && len === n - 1 ? 'is-goal' : ''}`}
                  style={{ gridRow: n - len, gridColumn: i + 1, marginLeft: `${len * 50}%`, marginRight: `-${len * 50}%` }}
                >
                  {on ? (set.length ? set.join(' ') : '∅') : ''}
                </div>
              )
            }),
          )}
          {tokens.map((t, i) => (
            <div key={`t${i}`} className="cyk-token" style={{ gridRow: n + 1, gridColumn: i + 1 }}>
              {t}
            </div>
          ))}
        </div>
        <Stepper step={k} max={order.length} onChange={setStep} />
      </div>
    </Figure>
  )
}
