import { useState } from 'react'
import { parseAll, parseGrammar, tokenize, type Tree } from '../lib/grammar'
import { Figure, Segmented } from '@core/viz/Figure'
import { GRAMMARS } from './grammars'
import { Stepper } from './Stepper'
import { TreeView } from './TreeView'

function expansionOrder(t: Tree, rightmost: boolean): Tree[] {
  if (t.kind !== 'nt' || !t.children) return []
  const kids = rightmost ? [...t.children].reverse() : t.children
  return [t, ...kids.flatMap((k) => expansionOrder(k, rightmost))]
}

export function ParseTreeViz() {
  const g = parseGrammar(GRAMMARS.arith)
  const [input, setInput] = useState('a + b * c')
  const [mode, setMode] = useState<'leftmost' | 'rightmost'>('leftmost')
  const [step, setStep] = useState(0)
  const tree = parseAll(g, tokenize(g, input), 1)[0]
  const order = tree ? expansionOrder(tree, mode === 'rightmost') : []
  const k = Math.min(step, order.length)
  const expanded = new Set(order.slice(0, k))
  const frontier = (t: Tree): string[] => (expanded.has(t) ? t.children!.flatMap(frontier).filter((s) => s !== 'ε') : [t.label])
  const forms = Array.from({ length: k + 1 }, (_, i) => {
    const before = new Set(order.slice(0, i))
    const f = (t: Tree): string[] => (before.has(t) ? t.children!.flatMap(f).filter((s) => s !== 'ε') : [t.label])
    return tree ? f(tree).join(' ') : ''
  })
  const paint = (t: Tree, visible: boolean): Tree => ({
    ...t,
    tone: !visible ? 'dim' : t === order[k - 1] ? 'active' : undefined,
    children: t.children?.map((c) => paint(c, visible && expanded.has(t))),
  })
  return (
    <Figure
      caption="One parse tree, two derivation orders. Leftmost always expands the leftmost nonterminal and rightmost the rightmost one. Both visit every node of the same tree, just in a different order."
      controls={
        <>
          <input className="field" value={input} onChange={(e) => (setInput(e.target.value), setStep(0))} />
          <Segmented options={['leftmost', 'rightmost'] as const} value={mode} onChange={(m) => (setMode(m), setStep(0))} />
          {tree && <div className="formula mono">{frontier(tree).join(' ')}</div>}
          {!tree && <span className="verdict bad">not in L(G)</span>}
        </>
      }
    >
      {tree && (
        <div className="figure-stack">
          <TreeView tree={paint(tree, true)} levelGap={46} />
          <div className="derivation-log">
            {forms.map((f, i) => (
              <div key={i}>
                {i > 0 ? (
                  <span className="step-arrow">{mode === 'leftmost' ? '⇒lm' : '⇒rm'}</span>
                ) : (
                  <span className="step-arrow" style={{ visibility: 'hidden' }}>
                    ⇒lm
                  </span>
                )}
                {f}
              </div>
            ))}
          </div>
          <Stepper step={k} max={order.length} onChange={setStep} />
        </div>
      )}
    </Figure>
  )
}
