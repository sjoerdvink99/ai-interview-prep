import { useState } from 'react'
import { parseAll, parseGrammar, type Tree } from '../lib/grammar'
import { scan } from '../lib/lexer'
import { Figure } from '@core/viz/Figure'
import { Stage } from './PipelineViz'
import { TreeView } from './TreeView'

const GRAMMAR = parseGrammar(`Command -> Verb Things | Verb Things Filter
Verb -> show | hide | highlight
Things -> nodes | edges
Filter -> where Attribute Compare number
Attribute -> degree
Compare -> > | <`)

const RULES = [
  { name: 'space', pattern: '\\s+', skip: true },
  { name: 'word', pattern: '[a-z]+' },
  { name: 'number', pattern: '\\d+' },
  { name: 'symbol', pattern: '[<>]' },
]

const NODES: [number, number][] = [
  [60, 60],
  [170, 40],
  [280, 70],
  [370, 40],
  [110, 150],
  [230, 150],
  [340, 160],
  [60, 230],
  [200, 235],
  [320, 240],
]
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [1, 4],
  [1, 5],
  [2, 5],
  [5, 6],
  [3, 6],
  [4, 7],
  [4, 8],
  [5, 8],
  [6, 9],
  [8, 9],
  [5, 9],
]
const degree = (i: number) => EDGES.filter((e) => e.includes(i)).length
const COLOR: Record<string, string> = { word: 'var(--nt)', number: 'var(--ok)', symbol: 'var(--t)' }
const EXAMPLES = [
  'highlight nodes where degree > 3',
  'hide edges',
  'show nodes where degree < 3',
  'highlight where nodes',
  'show nodes where degree ~ 3',
]

const leaves = (t: Tree): string[] => (t.children ? t.children.flatMap(leaves) : [t.label])
const find = (t: Tree, label: string): Tree | undefined => (t.label === label ? t : t.children?.map((c) => find(c, label)).find(Boolean))

export function BigPictureViz() {
  const [src, setSrc] = useState(EXAMPLES[0])
  const lexed = scan(src.toLowerCase(), RULES)
  const tokens = lexed.tokens
  const symbols = tokens.map((t) => (t.type === 'number' ? 'number' : t.text))
  const tree = lexed.error ? undefined : parseAll(GRAMMAR, symbols, 1)[0]
  let i = 0
  const relabel = (t: Tree): Tree =>
    t.children
      ? { ...t, children: t.children.map(relabel) }
      : t.label === 'number'
        ? { ...t, label: tokens[i++]?.text ?? t.label }
        : (i++, t)
  const shown = tree && relabel(tree)
  const verb = shown && leaves(find(shown, 'Verb')!)[0]
  const things = shown && leaves(find(shown, 'Things')!)[0]
  const filter = shown && find(shown, 'Filter')
  const [, , cmp, num] = filter ? leaves(filter) : []
  const match = (n: number) => !filter || (cmp === '>' ? degree(n) > Number(num) : degree(n) < Number(num))
  const action = shown && {
    action: verb,
    target: things,
    ...(filter ? { where: { attribute: 'degree', compare: cmp, value: Number(num) } } : {}),
  }
  const visibleNode = (n: number) =>
    !(verb === 'hide' && things === 'nodes' && match(n)) && !(verb === 'show' && things === 'nodes' && !match(n))
  const lit = (n: number) => verb === 'highlight' && things === 'nodes' && match(n)
  const edgeVisible = !(verb === 'hide' && things === 'edges')
  const edgeLit = verb === 'highlight' && things === 'edges'
  return (
    <Figure caption="Type a command for a graph tool, or click an example. Each box is one step of turning text into action, and each step is a module of this course. Try the broken examples to see which step catches which mistake.">
      <div className="figure-stack">
        <div className="token-chips">
          {EXAMPLES.map((e) => (
            <button
              key={e}
              className="token"
              style={{ '--tc': e === src ? 'var(--active)' : 'var(--faint)' } as React.CSSProperties}
              onClick={() => setSrc(e)}
            >
              {e}
            </button>
          ))}
        </div>
        <Stage n={1} title="Text" sub="a string of characters · modules 0–1">
          <input className="field" value={src} onChange={(e) => setSrc(e.target.value)} />
        </Stage>
        <Stage n={2} title="Words (tokens)" sub="group characters into meaningful chunks · lesson 3.1" bad={!!lexed.error}>
          <div className="token-chips">
            {tokens.map((t, j) => (
              <span key={j} className="token" style={{ '--tc': COLOR[t.type] } as React.CSSProperties}>
                {t.text}
                <small>{t.type}</small>
              </span>
            ))}
          </div>
          {lexed.error && <div className="error-text">“{lexed.error.char}” is not a symbol this language knows</div>}
        </Stage>
        <Stage n={3} title="Structure (parse tree)" sub="check the words fit the grammar · modules 2–3" bad={!lexed.error && !tree}>
          {shown ? (
            <TreeView tree={shown} levelGap={42} maxWidth={560} />
          ) : (
            !lexed.error && <div className="error-text">These words are not in an order the grammar allows</div>
          )}
        </Stage>
        <Stage n={4} title="Meaning" sub="turn the tree into a precise instruction · module 4">
          {action && (
            <pre className="grammar-view mono" style={{ margin: 0, fontSize: 13 }}>
              {JSON.stringify(action, null, 2)}
            </pre>
          )}
        </Stage>
        <Stage n={5} title="Action" sub="carry it out · module 5">
          {action && (
            <svg viewBox="0 0 430 280" style={{ width: '100%', maxWidth: 430 }}>
              {edgeVisible &&
                EDGES.map(([p, q], j) =>
                  visibleNode(p) && visibleNode(q) ? (
                    <line
                      key={j}
                      x1={NODES[p][0]}
                      y1={NODES[p][1]}
                      x2={NODES[q][0]}
                      y2={NODES[q][1]}
                      stroke={edgeLit ? 'var(--active)' : 'var(--faint)'}
                      strokeWidth={edgeLit ? 2.5 : 1.5}
                    />
                  ) : null,
                )}
              {NODES.map(([x, y], n) =>
                visibleNode(n) ? (
                  <g key={n}>
                    <circle
                      cx={x}
                      cy={y}
                      r={16}
                      fill={lit(n) ? 'var(--active)' : 'var(--surface)'}
                      stroke={lit(n) ? 'var(--active)' : 'var(--ink-2)'}
                      strokeWidth={1.5}
                    />
                    <text
                      x={x}
                      y={y + 4.5}
                      textAnchor="middle"
                      className="mono"
                      style={{ fontSize: 12, fill: lit(n) ? 'white' : 'var(--ink)' }}
                    >
                      {degree(n)}
                    </text>
                  </g>
                ) : null,
              )}
            </svg>
          )}
        </Stage>
      </div>
    </Figure>
  )
}
