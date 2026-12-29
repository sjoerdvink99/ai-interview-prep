import { useState } from 'react'
import { parseAll, parseGrammar, type Tree } from '../lib/grammar'
import { lex, parse, toTree } from '../lib/lang'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { TreeView } from './TreeView'

const CST = parseGrammar('E -> E + T | E - T | T\nT -> T * F | F\nF -> ( E ) | n')
const count = (t: Tree): number => 1 + (t.children ?? []).reduce((s, c) => s + count(c), 0)

export function AstViz() {
  const [src, setSrc] = useState('(1 + 2) * 3')
  const [view, setView] = useState<'both' | 'CST' | 'AST'>('both')
  let cst: Tree | undefined
  let ast: Tree | undefined
  let error: string | undefined
  try {
    const toks = lex(src)
    const nums = toks.filter((t) => t.type === 'num').map((t) => t.text)
    const raw = parseAll(
      CST,
      toks.map((t) => (t.type === 'num' ? 'n' : t.text)),
      1,
    )[0]
    let i = 0
    const relabel = (t: Tree): Tree =>
      t.label === 'n' && !t.children ? { ...t, label: nums[i++] } : { ...t, children: t.children?.map(relabel) }
    cst = raw && relabel(raw)
    ast = toTree(parse(src))
  } catch (e) {
    error = (e as Error).message
  }
  return (
    <Figure
      caption="The concrete syntax tree (CST) records every grammar rule used, parentheses included. The abstract syntax tree (AST) keeps only what matters for meaning: the parentheses have become the shape of the tree."
      controls={
        <>
          <input className="field" value={src} onChange={(e) => setSrc(e.target.value)} />
          <Segmented options={['both', 'CST', 'AST'] as const} value={view} onChange={setView} />
          {cst && <Readout label="\text{CST nodes}" value={count(cst)} />}
          {ast && <Readout label="\text{AST nodes}" value={count(ast)} />}
          {error && <div className="error-text">{error}</div>}
          {!error && !cst && <div className="error-text">The CST grammar here covers only + - * ( ) and numbers.</div>}
        </>
      }
    >
      <div className={view === 'both' ? 'split' : 'figure-stack'}>
        {cst && view !== 'AST' && (
          <div>
            <div className="panel-title">Concrete (parse) tree</div>
            <TreeView tree={cst} levelGap={38} />
          </div>
        )}
        {ast && view !== 'CST' && (
          <div>
            <div className="panel-title">Abstract syntax tree</div>
            <TreeView tree={ast} levelGap={46} />
          </div>
        )}
      </div>
    </Figure>
  )
}
