import { useState } from 'react'
import { M } from '@core/ui/M'
import { alphabet } from '../lib/automata'
import { C } from './colors'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { Machine } from './Machine'
import { MACHINES, texName } from './machines'

type Part = 'Q' | 'Σ' | 'δ' | 'q₀' | 'F'

const PARTS: { part: Part; tex: string; read: string }[] = [
  { part: 'Q', tex: 'Q = \\{q_0, q_1, q_2\\}', read: 'a finite set of states' },
  { part: 'Σ', tex: '\\Sigma = \\{a, b\\}', read: 'the input alphabet' },
  { part: 'δ', tex: '\\delta : Q \\times \\Sigma \\to Q', read: 'the transition function' },
  { part: 'q₀', tex: 'q_0 \\in Q', read: 'the start state' },
  { part: 'F', tex: 'F = \\{q_2\\} \\subseteq Q', read: 'the accept states' },
]

export function AnatomyViz() {
  const m = MACHINES['ends-ab']
  const [part, setPart] = useState<Part>('δ')
  const [q, setQ] = useState('q₁')
  const [s, setS] = useState('b')
  const target = m.edges.find((e) => e.from === q && e.label === s)!.to
  const tint: Record<string, string> =
    part === 'Q'
      ? Object.fromEntries(m.states.map((x) => [x, C.nt]))
      : part === 'q₀'
        ? { [m.start]: C.nt }
        : part === 'F'
          ? { 'q₂': C.ok }
          : part === 'δ'
            ? { [q]: C.nt, [target]: C.active }
            : {}
  return (
    <Figure
      caption="The machine for “strings that end in ab”, written as a 5-tuple. Click each component to see where it lives in the picture. Use δ to look up single transitions."
      controls={
        <>
          <M>{'M = (Q, \\Sigma, \\delta, q_0, F)'}</M>
          {PARTS.map((p) => (
            <button key={p.part} className={`part-button ${part === p.part ? 'is-on' : ''}`} onClick={() => setPart(p.part)}>
              <M>{p.tex}</M>
              <small>{p.read}</small>
            </button>
          ))}
        </>
      }
    >
      <div className="figure-stack">
        <Machine
          {...m}
          width={460}
          height={230}
          tint={tint}
          edgeTint={part === 'Σ' ? C.t : undefined}
          hot={part === 'δ' ? [{ from: q, to: target, label: s }] : []}
        />
        {part === 'δ' && (
          <div className="row">
            <Segmented options={m.states} value={q} onChange={setQ} />
            <Segmented options={alphabet(m)} value={s} onChange={setS} />
            <Readout label={`\\delta(${texName(q)}, ${s})`} value={target} />
          </div>
        )}
        <table className="grid-table" style={{ maxWidth: 300 }}>
          <thead>
            <tr>
              <th>δ</th>
              {alphabet(m).map((a) => (
                <th key={a}>{a}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.states.map((x) => (
              <tr key={x}>
                <th>{x}</th>
                {alphabet(m).map((a) => (
                  <td key={a} className={x === q && a === s ? 'is-active' : ''}>
                    {m.edges.find((ed) => ed.from === x && ed.label === a)!.to}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  )
}
