import { useState } from 'react'
import { M } from '@core/ui/M'
import { compile, execute, parse } from '../lib/lang'
import { Figure } from '@core/viz/Figure'
import { Stepper } from './Stepper'

const SCHEME = [
  '[\\![ n ]\\!] = \\texttt{PUSH}\\ n',
  '[\\![ x ]\\!] = \\texttt{LOAD}\\ x',
  '[\\![ e_1 \\oplus e_2 ]\\!] = [\\![ e_1 ]\\!];\\ [\\![ e_2 ]\\!];\\ \\texttt{OP}_{\\oplus}',
  '[\\![ \\textsf{if}\\ e_1\\ \\textsf{then}\\ e_2\\ \\textsf{else}\\ e_3 ]\\!] = [\\![ e_1 ]\\!];\\ \\texttt{JMPF}\\ \\ell_1;\\ [\\![ e_2 ]\\!];\\ \\texttt{JMP}\\ \\ell_2;\\ \\ell_1\\!: [\\![ e_3 ]\\!];\\ \\ell_2\\!:',
  '[\\![ \\textsf{let}\\ x = e_1\\ \\textsf{in}\\ e_2 ]\\!] = [\\![ e_1 ]\\!];\\ \\texttt{BIND}\\ x;\\ [\\![ e_2 ]\\!];\\ \\texttt{UNBIND}\\ x',
]

export function VmViz() {
  const [src, setSrc] = useState('let x = 4 in (x + 1) * (x - 2)')
  const [step, setStep] = useState(0)
  let compiled
  try {
    const code = compile(parse(src))
    compiled = { code, states: execute(code) }
  } catch (e) {
    compiled = { error: (e as Error).message }
  }
  if ('error' in compiled) {
    return (
      <Figure>
        <input className="field" value={src} onChange={(e) => setSrc(e.target.value)} />
        <div className="error-text">{compiled.error}</div>
      </Figure>
    )
  }
  const { code, states } = compiled
  const k = Math.min(step, states.length - 1)
  const s = states[k]
  return (
    <Figure
      caption="The compiler walks the AST in post-order. Operands are emitted before their operator, so evaluation needs no registers and no tree, only a stack. Step through and watch values flow onto the stack and back off."
      controls={
        <>
          <input className="field" value={src} onChange={(e) => (setSrc(e.target.value), setStep(0))} />
          {SCHEME.map((t) => (
            <M key={t}>{t}</M>
          ))}
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <div>
              <div className="panel-title">Stack</div>
              <div className="stack">
                {s.stack.map((v, i) => (
                  <span key={i}>{String(v)}</span>
                ))}
              </div>
            </div>
            <div>
              <div className="panel-title">Environment</div>
              <div className="mono">{s.env.length ? s.env.map(([n, v]) => `${n}↦${v}`).join(', ') : '∅'}</div>
            </div>
          </div>
          {s.error && <span className="verdict bad">{s.error}</span>}
          {k === states.length - 1 && !s.error && <span className="verdict ok">halt: result {String(s.stack[0])}</span>}
        </>
      }
    >
      <div className="figure-stack">
        <div className="code-list">
          {code.map((c, i) => (
            <div key={i} className={i === s.pc && k < states.length - 1 ? 'is-active' : ''}>
              <span className="pc">{i}</span>
              <span className="op">{c.op}</span>
              <span>
                {c.arg ?? ''} {c.src && <span className="src"> ; {c.src}</span>}
              </span>
            </div>
          ))}
        </div>
        <Stepper step={k} max={states.length - 1} onChange={setStep} />
      </div>
    </Figure>
  )
}
