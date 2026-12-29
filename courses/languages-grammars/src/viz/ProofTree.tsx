import { useState } from 'react'
import type { Derivation } from '../lib/lang'

export function ProofTree({ d, depth = 0, open = 6 }: { d: Derivation; depth?: number; open?: number }) {
  const [shown, setShown] = useState(depth < open)
  const bad = !!d.error || d.out === '⊥' || d.out === '✗'
  return (
    <div className={`proof ${bad ? 'is-bad' : ''}`}>
      {d.premises.length > 0 && (
        <div className="premises">
          {shown ? (
            d.premises.map((p, i) => <ProofTree key={i} d={p} depth={depth + 1} open={open} />)
          ) : (
            <button className="proof-more" onClick={() => setShown(true)}>
              ⋮ {d.premises.length} premise{d.premises.length > 1 ? 's' : ''}
            </button>
          )}
        </div>
      )}
      <div className="proof-bar">
        <span className="proof-rule">{d.rule}</span>
      </div>
      <button className="proof-conclusion" onClick={() => d.premises.length && setShown(!shown)} title={d.error}>
        <span className="ctx">{d.ctx}</span> ⊢ <code>{d.expr}</code> {d.rel} <b>{d.out}</b>
      </button>
      {d.error && !d.premises.some((p) => p.error) && <div className="proof-error">{d.error}</div>}
    </div>
  )
}
