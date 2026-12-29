import { useMemo, useState } from 'react'
import { M } from '@core/ui/M'
import { generate, parseAll, parseGrammar, tokenize, treeSize } from '../lib/grammar'
import { Figure, Segmented } from '@core/viz/Figure'
import { GrammarView } from './GrammarView'
import { GRAMMARS, type GrammarKey } from './grammars'
import { TreeView } from './TreeView'

const tex = (xs: string[]) => `\\{${xs.map((x) => `\\texttt{${x.replace(/([{}$&#_%])/g, '\\$1').replace(/'/g, "{'}")}}`).join(', ')}\\}`

const MAX_NODES = 2000

export function GrammarPlayground({
  presets = ['anbn', 'parens', 'command'] as GrammarKey[],
  input: initial = 'a a b b',
}: {
  presets?: GrammarKey[]
  input?: string
}) {
  const [src, setSrc] = useState(GRAMMARS[presets[0]])
  const [input, setInput] = useState(initial)
  const g = useMemo(() => parseGrammar(src), [src])
  const samples = useMemo(() => generate(g, 7, 16), [g])
  const trees = useMemo(() => parseAll(g, tokenize(g, input), 1), [g, input])
  const key = presets.find((k) => GRAMMARS[k] === src) ?? ''
  return (
    <Figure
      caption="Edit the grammar: one rule per line, written A -> α | β. Every symbol that appears on a left-hand side is a nonterminal. All other symbols are terminals."
      controls={
        <>
          <Segmented
            options={presets}
            value={key as GrammarKey}
            onChange={(k) => (
              setSrc(GRAMMARS[k]),
              setInput(k === 'command' ? 'highlight nodes where degree > num' : k === 'parens' ? '( ( ) ) ( )' : 'a a b b')
            )}
          />
          <textarea className="field" rows={5} value={src} onChange={(e) => setSrc(e.target.value)} />
          <div>
            <span className="field-label">Is w ∈ L(G)?</span>
            <input className="field" value={input} onChange={(e) => setInput(e.target.value)} />
          </div>
          <span className={`verdict ${trees.length ? 'ok' : 'bad'}`}>{trees.length ? `${g.start} ⇒* w: yes` : 'no derivation found'}</span>
        </>
      }
    >
      <div className="figure-stack">
        <div className="formal-tuple">
          <M>{`G = (V, \\Sigma, R, ${g.start.replace(/'/g, "'")})`}</M>
          <M>{`V = ${tex(g.nonterminals)}`}</M>
          <M>{`\\Sigma = ${tex(g.terminals)}`}</M>
        </div>
        <GrammarView g={g} />
        <div>
          <div className="panel-title">Shortest strings in L(G)</div>
          <div className="token-chips">
            {samples.map((s) => (
              <button key={s} className="token" onClick={() => setInput(s)}>
                {s || 'ε'}
              </button>
            ))}
          </div>
        </div>
        {trees[0] &&
          (treeSize(trees[0]) <= MAX_NODES ? (
            <TreeView tree={trees[0]} showYield levelGap={44} />
          ) : (
            <p className="muted">The parse tree is too large to draw.</p>
          ))}
      </div>
    </Figure>
  )
}
