import { useState } from 'react'
import { compile, evaluate, optimize, parse, toTree, type Rewrite } from '../lib/lang'
import { Figure, Readout, Toggle } from '@core/viz/Figure'
import { TreeView } from './TreeView'

export function OptimizeViz() {
  const [src, setSrc] = useState('let x = 2 * 3 in if x < 10 then x + 1 else x * 100')
  const [passes, setPasses] = useState({ fold: true, branch: true, propagate: true })
  let out
  try {
    const e = parse(src)
    const log: Rewrite[] = []
    const o = optimize(e, passes, log)
    out = { e, o, log, before: compile(e).length, after: compile(o).length, v1: evaluate(e).value, v2: evaluate(o).value }
  } catch (err) {
    out = { error: (err as Error).message }
  }
  return (
    <Figure
      caption="An optimizer rewrites the AST into a smaller program with the same meaning. Turn passes on and off to see what each contributes. The last readout checks the one rule an optimizer must never break: the value stays the same."
      controls={
        <>
          <textarea className="field" rows={3} value={src} onChange={(e) => setSrc(e.target.value)} />
          <Toggle label="constant folding" checked={passes.fold} onChange={(fold) => setPasses({ ...passes, fold })} />
          <Toggle label="dead-branch elimination" checked={passes.branch} onChange={(branch) => setPasses({ ...passes, branch })} />
          <Toggle label="constant propagation" checked={passes.propagate} onChange={(propagate) => setPasses({ ...passes, propagate })} />
          {'error' in out ? (
            <div className="error-text">{out.error}</div>
          ) : (
            <>
              <Readout label="|\text{code}|\ \text{before} \to \text{after}" value={`${out.before} → ${out.after}`} />
              <Readout label="[\![e]\!] = [\![\text{opt}(e)]\!]" value={out.v1 === out.v2 ? `✓ ${String(out.v1)}` : '✗'} />
            </>
          )}
        </>
      }
    >
      {!('error' in out) && (
        <div className="figure-stack">
          <div className="split">
            <div>
              <div className="panel-title">e</div>
              <TreeView tree={toTree(out.e)} levelGap={40} />
            </div>
            <div>
              <div className="panel-title">opt(e)</div>
              <TreeView tree={toTree(out.o)} levelGap={40} />
            </div>
          </div>
          <div className="trace-list">
            {out.log.map((r, i) => (
              <div key={i}>
                <b>{r.rule}</b>: {r.before} ⟶ {r.after}
              </div>
            ))}
          </div>
        </div>
      )}
    </Figure>
  )
}
