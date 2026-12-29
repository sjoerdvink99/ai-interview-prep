import { useState } from 'react'
import { layered, subset } from '../lib/automata'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { Machine } from './Machine'
import { MACHINES } from './machines'
import { Stepper } from './Stepper'

const letter = (i: number) => String.fromCharCode(65 + i)

export function SubsetViz() {
  const [key, setKey] = useState('nfa-ends-ab')
  const nfa = MACHINES[key]
  const { dfa, steps } = subset(nfa)
  const [step, setStep] = useState(0)
  const k = Math.min(step, steps.length)
  const done = steps.slice(0, k)
  const known = [dfa.start, ...done.filter((s) => s.fresh).map((s) => s.to)]
  const names = Object.fromEntries(dfa.states.map((s, i) => [s, letter(i)]))
  const pos = layered(dfa, 460, 240)
  const cur = steps[k - 1]
  const members = (s: string) => (s === '∅' ? [] : s.slice(1, -1).split(','))
  return (
    <Figure
      caption="Each DFA state stands for a set of NFA states. Step through: for every discovered set and every symbol, follow all NFA arrows and take the ε-closure. A new set becomes a new DFA state."
      controls={
        <>
          <Segmented
            options={[
              { value: 'nfa-ends-ab', label: 'ends with ab' },
              { value: 'nfa-third', label: '3rd-last is a' },
              { value: 'nfa-eps', label: '(ab)* ∪ a*' },
            ]}
            value={key}
            onChange={(v) => (setKey(v), setStep(0))}
          />
          <Readout label="|Q_{\text{NFA}}|" value={nfa.states.length} />
          <Readout label="|Q_{\text{DFA}}|\ \text{so far}" value={known.length} />
          <Readout label="2^{|Q_{\text{NFA}}|}" value={2 ** nfa.states.length} />
          {cur && (
            <div className="formula mono">
              δ({names[cur.from]}, {cur.symbol}) = {names[cur.to]} {cur.fresh && <b style={{ color: 'var(--ok)' }}>new</b>}
            </div>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <div className="figure-stack">
          <div>
            <div className="panel-title">NFA N</div>
            <Machine {...nfa} width={460} height={240} active={cur ? members(cur.from) : members(dfa.start)} r={18} />
          </div>
          <div>
            <div className="panel-title">DFA D = subset(N)</div>
            <Machine
              states={known}
              start={dfa.start}
              accept={dfa.accept}
              edges={done.map((s) => ({ from: s.from, to: s.to, label: s.symbol }))}
              hot={cur ? [{ from: cur.from, to: cur.to, label: cur.symbol }] : []}
              active={cur ? [cur.to] : [dfa.start]}
              pos={pos}
              width={460}
              height={240}
              r={18}
              labelOf={(s) => names[s]}
            />
          </div>
        </div>
        <table className="grid-table">
          <thead>
            <tr>
              <th>DFA state</th>
              <th>set of NFA states</th>
              <th>accepting?</th>
            </tr>
          </thead>
          <tbody>
            {known.map((s) => (
              <tr key={s} className={cur && cur.to === s ? 'is-active' : ''}>
                <td>{names[s]}</td>
                <td>{s}</td>
                <td>{dfa.accept.includes(s) ? 'yes: contains an accept state' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Stepper step={k} max={steps.length} onChange={setStep} />
      </div>
    </Figure>
  )
}
