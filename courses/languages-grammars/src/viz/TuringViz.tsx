import { useState } from 'react'
import { BLANK, ruleKey, runTm, type TuringMachine } from '../lib/turing'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { Stepper } from './Stepper'

const r = (spec: string): TuringMachine['rules'] =>
  Object.fromEntries(
    spec
      .trim()
      .split('\n')
      .map((line) => {
        const [s, a, w, m, n] = line.trim().split(/\s+/)
        return [ruleKey(s, a), [w, m as 'L' | 'R', n] as const]
      }),
  )

const MACHINES: Record<string, TuringMachine & { title: string; sample: string; note: string }> = {
  increment: {
    title: 'binary +1',
    sample: '1011',
    note: 'Walk right to the end, then add 1 from the right, carrying as you go.',
    start: 'right',
    accept: 'done',
    rules: r(`
      right 0 0 R right
      right 1 1 R right
      right _ _ L carry
      carry 1 0 L carry
      carry 0 1 L done
      carry _ 1 L done`),
  },
  abc: {
    title: 'aⁿbⁿcⁿ',
    sample: 'aabbcc',
    note: 'Cross off one a (X), one b (Y) and one c (Z) per pass. Accept when only crossed-off symbols remain. One stack cannot do this, but a tape can.',
    start: 'q0',
    accept: 'yes',
    rules: r(`
      q0 a X R q1
      q0 Y Y R q4
      q0 _ _ R yes
      q1 a a R q1
      q1 Y Y R q1
      q1 b Y R q2
      q2 b b R q2
      q2 Z Z R q2
      q2 c Z L q3
      q3 a a L q3
      q3 b b L q3
      q3 Y Y L q3
      q3 Z Z L q3
      q3 X X R q0
      q4 Y Y R q4
      q4 Z Z R q4
      q4 _ _ R yes`),
  },
  forever: {
    title: 'never halts',
    sample: 'ab',
    note: 'This machine just walks right forever. Watching it run, you can never be sure it will not stop later: that is the halting problem in miniature.',
    start: 'walk',
    accept: 'never',
    rules: r(`
      walk a a R walk
      walk b b R walk
      walk _ _ R walk`),
  },
}

export function TuringViz() {
  const [key, setKey] = useState('abc')
  const m = MACHINES[key]
  const [input, setInput] = useState(m.sample)
  const [step, setStep] = useState(0)
  const { configs, outcome } = runTm(m, input, key === 'forever' ? 60 : Math.min(5000, 400 + input.length ** 2))
  const k = Math.min(step, configs.length - 1)
  const c = configs[k]
  const next = configs[k + 1]?.rule
  const cells = Array.from({ length: 15 }, (_, i) => c.head - 7 + i)
  const done = k === configs.length - 1
  return (
    <Figure
      caption={m.note}
      controls={
        <>
          <Segmented
            options={Object.keys(MACHINES).map((x) => ({ value: x, label: MACHINES[x].title }))}
            value={key}
            onChange={(x) => (setKey(x), setInput(MACHINES[x].sample), setStep(0))}
          />
          <input className="field" value={input} onChange={(e) => (setInput(e.target.value.replace(/\s/g, '')), setStep(0))} />
          <Readout label="\text{state}" value={c.state} />
          <Readout label="\text{steps}" value={k} />
          {done && (
            <span className={`verdict ${outcome === 'accept' ? 'ok' : outcome === 'reject' ? 'bad' : ''}`}>
              {outcome === 'accept'
                ? 'halted: accept'
                : outcome === 'reject'
                  ? 'halted: no rule applies, reject'
                  : `still running after ${k} steps…`}
            </span>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <div className="tm-tape">
          {cells.map((i) => (
            <span key={i} className={i === c.head ? 'head' : ''}>
              {c.tape[i] ?? BLANK}
            </span>
          ))}
        </div>
        <div className="tm-head">
          ▲ head in state <b>{c.state}</b>
        </div>
        <div className="table-scroll" style={{ maxHeight: 260, overflowY: 'auto' }}>
          <table className="grid-table">
            <thead>
              <tr>
                <th>state</th>
                <th>reads</th>
                <th>writes</th>
                <th>moves</th>
                <th>next state</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(m.rules).map(([k2, [w, mv, n]]) => {
                const [s, a] = k2.split(',')
                return (
                  <tr key={k2} className={k2 === next ? 'is-active' : ''}>
                    <td>{s}</td>
                    <td>{a}</td>
                    <td>{w}</td>
                    <td>{mv === 'R' ? '→' : '←'}</td>
                    <td>{n}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <Stepper step={k} max={configs.length - 1} onChange={setStep} />
      </div>
    </Figure>
  )
}
