import { useState } from 'react'
import { prattEval, prattParse, prattShow, prattTree, type OpSpec } from '../lib/pratt'
import { Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { TreeView } from './TreeView'

const INIT: Record<string, OpSpec> = {
  '+': { bp: 1, assoc: 'left' },
  '-': { bp: 1, assoc: 'left' },
  '*': { bp: 2, assoc: 'left' },
  '^': { bp: 3, assoc: 'right' },
}

export function PrattViz() {
  const [src, setSrc] = useState('8 - 3 - 1 + 2 * 3 ^ 2')
  const [ops, setOps] = useState(INIT)
  const set = (op: string, patch: Partial<OpSpec>) => setOps({ ...ops, [op]: { ...ops[op], ...patch } })
  let result: ReturnType<typeof prattParse> | undefined
  let error: string | undefined
  try {
    result = prattParse(src, ops)
  } catch (e) {
    error = (e as Error).message
  }
  return (
    <Figure
      caption="Precedence and associativity decide the shape of the tree, and the shape decides the meaning. Give each operator a binding power and a direction, then watch the tree, the parenthesization and the value change."
      controls={
        <>
          <input className="field" value={src} onChange={(e) => setSrc(e.target.value)} />
          {Object.keys(ops).map((op) => (
            <div key={op} className="op-row">
              <Slider
                label={`\\texttt{${op === '^' ? '\\^{}' : op}}`}
                value={ops[op].bp}
                onChange={(bp) => set(op, { bp })}
                min={1}
                max={4}
                step={1}
                digits={0}
              />
              <Segmented options={['left', 'right'] as const} value={ops[op].assoc} onChange={(assoc) => set(op, { assoc })} />
            </div>
          ))}
          <button className="link" onClick={() => setOps(INIT)}>
            Reset to the usual conventions
          </button>
        </>
      }
    >
      <div className="figure-stack">
        {error && <div className="error-text">{error}</div>}
        {result && (
          <>
            <TreeView tree={prattTree(result.root)} levelGap={42} />
            <Readout label="\text{reads as}" value={prattShow(result.root)} />
            <Readout label="\text{value}" value={Number(prattEval(result.root).toFixed(4))} />
            <div className="trace-list">
              {result.steps.map((s, i) => (
                <div key={i}>{s}</div>
              ))}
            </div>
          </>
        )}
      </div>
    </Figure>
  )
}
