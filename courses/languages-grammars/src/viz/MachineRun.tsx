import { useState } from 'react'
import { EPS, move, run } from '../lib/automata'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { Machine } from './Machine'
import { MACHINES, texName } from './machines'
import { Stepper } from './Stepper'
import { Tape } from './Tape'

export function MachineRun({ presets = ['even-a'], caption }: { presets?: string[]; caption?: string }) {
  const [key, setKey] = useState(presets[0])
  const m = MACHINES[key]
  const [input, setInput] = useState(m.sample)
  const [step, setStep] = useState(0)
  const sets = run(m, input)
  const k = Math.min(step, input.length)
  const active = [...sets[k]]
  const nfa =
    m.edges.some((e) => e.label === EPS) ||
    m.states.some((q) => new Set(m.edges.filter((e) => e.from === q).map((e) => e.label)).size < m.edges.filter((e) => e.from === q).length)
  const hot =
    k > 0
      ? m.edges.filter((e) => sets[k - 1].has(e.from) && e.label === input[k - 1] && move(m, new Set([e.from]), input[k - 1]).has(e.to))
      : []
  const done = k === input.length
  const accepted = active.some((q) => m.accept.includes(q))
  const prefix = k ? `\\texttt{${input.slice(0, k)}}` : '\\varepsilon'
  return (
    <Figure
      caption={
        caption ?? 'Type an input and step through it. The highlighted states are where the machine is after reading the grey prefix.'
      }
      controls={
        <>
          {presets.length > 1 && (
            <Segmented
              options={presets.map((p) => ({ value: p, label: MACHINES[p].title }))}
              value={key}
              onChange={(p) => (setKey(p), setInput(MACHINES[p].sample), setStep(0))}
            />
          )}
          <div>
            <span className="field-label">Input w</span>
            <input className="field" value={input} onChange={(e) => (setInput(e.target.value.replace(/\s/g, '')), setStep(0))} />
          </div>
          <Readout
            label={`\\hat\\delta(${texName(m.start)}, ${prefix})`}
            value={nfa ? (active.length ? `{${active.join(', ')}}` : '∅') : (active[0] ?? '∅')}
          />
          {done && <span className={`verdict ${accepted ? 'ok' : 'bad'}`}>{accepted ? 'accept: w ∈ L(M)' : 'reject: w ∉ L(M)'}</span>}
        </>
      }
    >
      <div className="figure-stack">
        <Machine {...m} width={460} height={240} active={active} hot={hot} />
        <Tape symbols={[...input]} head={k} tone={done ? (accepted ? 'ok' : 'bad') : undefined} />
        <Stepper step={k} max={input.length} onChange={setStep} />
      </div>
    </Figure>
  )
}
