import { useState } from 'react'
import { evaluate, parse, typeOf } from '../lib/lang'
import { Figure, Readout } from '@core/viz/Figure'
import { ProofTree } from './ProofTree'

const EVAL = ['2 + 3 * 4', 'let x = 3 in x * x', 'if 1 < 2 then 10 else 20', 'let x = 2 in let y = x + 1 in x * y']
const TYPE = [
  'let x = 3 in x < 4',
  'if 1 < 2 then 10 else 20',
  'if 1 then 2 else 3',
  'if true then 1 else false',
  '1 + true',
  'let b = 1 < 2 in b && true',
]

export function SemanticsViz({ mode = 'eval' }: { mode?: 'eval' | 'type' }) {
  const presets = mode === 'eval' ? EVAL : TYPE
  const [src, setSrc] = useState(presets[1])
  let body
  try {
    const e = parse(src)
    const ev = evaluate(e)
    const ty = typeOf(e)
    body = {
      d: mode === 'eval' ? ev.d : ty.d,
      value: ev.value,
      type: ty.type,
    }
  } catch (err) {
    body = { error: (err as Error).message }
  }
  return (
    <Figure
      caption={
        mode === 'eval'
          ? 'Big-step semantics as a proof tree. Each horizontal bar is one inference rule: if the premises above hold, the conclusion below holds. Read it from the bottom up. Click a conclusion to fold its subtree.'
          : 'A typing derivation. Each rule checks its premises before concluding a type. When a rule cannot apply, the derivation fails at that exact node, before the program ever runs.'
      }
      controls={
        <>
          <input className="field" value={src} onChange={(e) => setSrc(e.target.value)} />
          <div className="token-chips">
            {presets.map((p) => (
              <button
                key={p}
                className="token"
                style={{ '--tc': p === src ? 'var(--active)' : 'var(--faint)' } as React.CSSProperties}
                onClick={() => setSrc(p)}
              >
                {p}
              </button>
            ))}
          </div>
          {'error' in body ? (
            <div className="error-text">parse error: {body.error}</div>
          ) : (
            <>
              <Readout label="\varnothing \vdash e : \tau" value={body.type ?? 'ill-typed'} />
              <Readout label="\varnothing \vdash e \Downarrow v" value={body.value === undefined ? 'stuck' : String(body.value)} />
            </>
          )}
        </>
      }
    >
      <div className="proof-scroll">{'d' in body && body.d && <ProofTree key={src + mode} d={body.d} />}</div>
    </Figure>
  )
}
