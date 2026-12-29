import { useState } from 'react'
import { parseAll, parseGrammar, tokenize, type Tree } from '../lib/grammar'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { GrammarView } from './GrammarView'
import { GRAMMARS } from './grammars'
import { TreeView } from './TreeView'

const reading = (t: Tree): string => {
  if (!t.children) return t.label
  const parts = t.children.map(reading)
  return parts.length === 1 ? parts[0] : t.children[0].label === '(' ? parts[1] : `(${parts.join(' ')})`
}

export function AmbiguityViz() {
  const [which, setWhich] = useState<'ambiguous' | 'arith'>('ambiguous')
  const [input, setInput] = useState('a + b * c')
  const g = parseGrammar(GRAMMARS[which])
  const trees = parseAll(g, tokenize(g, input), 6)
  return (
    <Figure
      caption="All parse trees for the input. Under the ambiguous grammar, a + b * c has two trees, and they mean different things. The layered grammar leaves exactly one."
      controls={
        <>
          <Segmented
            options={
              [
                { value: 'ambiguous', label: 'ambiguous' },
                { value: 'arith', label: 'layered' },
              ] as { value: 'ambiguous' | 'arith'; label: string }[]
            }
            value={which}
            onChange={setWhich}
          />
          <GrammarView g={g} />
          <input className="field" value={input} onChange={(e) => setInput(e.target.value)} />
          <Readout label="\#\text{parse trees}" value={trees.length >= 6 ? '≥ 6' : trees.length} />
        </>
      }
    >
      <div className="tree-gallery">
        {trees.map((t, i) => (
          <div key={i}>
            <div className="panel-title">
              Tree {i + 1}: {reading(t)}
            </div>
            <TreeView tree={t} levelGap={40} />
          </div>
        ))}
        {!trees.length && <span className="verdict bad">no parse</span>}
      </div>
    </Figure>
  )
}
