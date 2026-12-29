import { useState } from 'react'
import { EPS, isNT, parseGrammar, type Production, type Tree } from '../lib/grammar'
import { Figure, Toggle } from '@core/viz/Figure'
import { GrammarView, Sym } from './GrammarView'
import { GRAMMARS, type GrammarKey } from './grammars'
import { TreeView } from './TreeView'

interface DNode {
  sym: string
  kids?: number[]
}

interface DState {
  nodes: DNode[]
  form: number[]
  lm?: boolean
}

export function DerivationViz({ grammar = 'anbn', target }: { grammar?: GrammarKey; target?: string }) {
  const g = parseGrammar(GRAMMARS[grammar])
  const init: DState = { nodes: [{ sym: g.start }], form: [0] }
  const [history, setHistory] = useState<DState[]>([init])
  const [picked, setPicked] = useState<number | null>(null)
  const [leftmost, setLeftmost] = useState(true)
  const cur = history[history.length - 1]
  const ntPositions = cur.form.map((id, i) => (isNT(g, cur.nodes[id].sym) ? i : -1)).filter((i) => i >= 0)
  const at = leftmost ? (ntPositions[0] ?? null) : picked
  const sym = at !== null ? cur.nodes[cur.form[at]]?.sym : undefined
  const apply = (p: Production) => {
    if (at === null || p.lhs !== sym) return
    const nodes = [...cur.nodes]
    const id = cur.form[at]
    const kids = (p.rhs.length ? p.rhs : [EPS]).map((s) => nodes.push({ sym: s }) - 1)
    nodes[id] = { ...nodes[id], kids }
    const form = [...cur.form.slice(0, at), ...kids.filter((k) => nodes[k].sym !== EPS), ...cur.form.slice(at + 1)]
    setHistory([...history, { nodes, form, lm: leftmost }])
    setPicked(null)
  }
  const toTree = (s: DState, id: number): Tree => {
    const n = s.nodes[id]
    if (n.kids) return { label: n.sym, kind: 'nt', children: n.kids.map((k) => toTree(s, k)) }
    const kind = n.sym === EPS ? 'eps' : isNT(g, n.sym) ? 'nt' : 't'
    return { label: n.sym, kind, tone: at !== null && id === cur.form[at] && s === cur ? 'active' : undefined }
  }
  const show = (s: DState) => s.form.map((id) => s.nodes[id].sym)
  const terminal = !ntPositions.length
  const word = show(cur).join(' ')
  return (
    <Figure
      caption={`Click a nonterminal in the sentential form (or let leftmost mode pick it), then click a production to rewrite it.${target ? ` Goal: derive “${target}”.` : ''} The parse tree records every choice.`}
      controls={
        <>
          <GrammarView g={g} onPick={apply} />
          <Toggle label="Leftmost derivation (⇒lm)" checked={leftmost} onChange={setLeftmost} />
          <div className="row">
            <button className="button" onClick={() => setHistory(history.slice(0, -1))} disabled={history.length < 2}>
              Undo
            </button>
            <button className="button" onClick={() => (setHistory([init]), setPicked(null))}>
              Reset
            </button>
          </div>
          {!leftmost && at === null && !terminal && <small className="muted">Click a blue nonterminal in the sentential form first.</small>}
          {terminal && (
            <span className={`verdict ${!target || word === target ? 'ok' : ''}`}>
              {`${g.start} ⇒* ${word || EPS}`} in {history.length - 1} steps
            </span>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <div className="sentential">
          {show(cur).map((s, i) =>
            isNT(g, s) ? (
              <button key={i} className={`sym-nt ${i === at ? 'is-picked' : ''}`} onClick={() => !leftmost && setPicked(i)}>
                {s}
              </button>
            ) : (
              <Sym key={i} s={s} g={g} />
            ),
          )}
          {!cur.form.length && <Sym s={EPS} />}
        </div>
        <div className="derivation-log">
          {history.map((s, i) => (
            <span key={i}>
              {i > 0 && <span className="step-arrow">{s.lm ? '⇒lm' : '⇒'}</span>}
              {show(s).join(' ') || 'ε'}
            </span>
          ))}
        </div>
        <TreeView tree={toTree(cur, 0)} showYield={terminal} />
      </div>
    </Figure>
  )
}
