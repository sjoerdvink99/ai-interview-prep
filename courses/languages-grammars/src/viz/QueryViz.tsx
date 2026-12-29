import { useState } from 'react'
import type { Tree } from '../lib/grammar'
import { parseQuery, runQuery, type Query, type Row } from '../lib/query'
import { Figure } from '@core/viz/Figure'
import { TreeView } from './TreeView'

const ROWS: Row[] = [
  { title: 'Sketching grammars', year: 2019, venue: 'UIST', citations: 41 },
  { title: 'Typed prompts', year: 2023, venue: 'CHI', citations: 88 },
  { title: 'Charts from schemas', year: 2021, venue: 'VIS', citations: 120 },
  { title: 'Malleable DSLs', year: 2024, venue: 'CHI', citations: 17 },
  { title: 'Parsing intent', year: 2022, venue: 'CHI', citations: 56 },
  { title: 'Spec-first agents', year: 2025, venue: 'UIST', citations: 9 },
  { title: 'Grammar-guided UIs', year: 2020, venue: 'VIS', citations: 73 },
]
const FIELDS = Object.keys(ROWS[0])
const PRESETS = [
  'where venue = "CHI" sort citations desc',
  'where year >= 2022 and citations > 15 select title, year',
  'where venue = "VIS" or title contains grammar sort year limit 2',
]

const queryTree = (q: Query): Tree => ({
  label: 'query',
  kind: 'node',
  children: [
    ...(q.where.length
      ? [
          {
            label: 'or',
            kind: 'node' as const,
            children: q.where.map((g) => ({
              label: 'and',
              kind: 'node' as const,
              children: g.map((c) => ({ label: `${c.field} ${c.op} ${c.value}`, kind: 't' as const })),
            })),
          },
        ]
      : []),
    ...(q.select.length ? [{ label: `select ${q.select.join(',')}`, kind: 't' as const }] : []),
    ...(q.sort ? [{ label: `sort ${q.sort.field}${q.sort.desc ? '↓' : '↑'}`, kind: 't' as const }] : []),
    ...(q.limit !== undefined ? [{ label: `limit ${q.limit}`, kind: 't' as const }] : []),
  ],
})

const toJs = (q: Query) => {
  const cond = q.where
    .map((g) =>
      g
        .map((c) =>
          c.op === 'contains'
            ? `String(r.${c.field}).toLowerCase().includes(${JSON.stringify(String(c.value).toLowerCase())})`
            : `r.${c.field} ${c.op === '=' ? '===' : c.op === '!=' ? '!==' : c.op} ${JSON.stringify(c.value)}`,
        )
        .join(' && '),
    )
    .join(' || ')
  return [
    'rows',
    cond && `  .filter(r => ${cond})`,
    q.sort && `  .sort((a, b) => ${q.sort.desc ? 'b' : 'a'}.${q.sort.field} > ${q.sort.desc ? 'a' : 'b'}.${q.sort.field} ? 1 : -1)`,
    q.limit !== undefined && `  .slice(0, ${q.limit})`,
    q.select.length && `  .map(r => ({ ${q.select.join(', ')} }))`,
  ]
    .filter(Boolean)
    .join('\n')
}

export function QueryViz() {
  const [src, setSrc] = useState(PRESETS[0])
  let q: Query | undefined
  let error: string | undefined
  try {
    q = parseQuery(src, FIELDS)
  } catch (e) {
    error = (e as Error).message
  }
  const out = q ? runQuery(q, ROWS) : []
  const cols = q?.select.length ? q.select : FIELDS
  return (
    <Figure
      caption="A tiny external DSL for filtering a table. The grammar is three short rules, a domain expert can read every sentence, and the same AST compiles to general-purpose code (bottom right)."
      controls={
        <>
          <textarea className="field" rows={3} value={src} onChange={(e) => setSrc(e.target.value)} />
          <div className="token-chips">
            {PRESETS.map((p, i) => (
              <button
                key={p}
                className="token"
                style={{ '--tc': p === src ? 'var(--active)' : 'var(--faint)' } as React.CSSProperties}
                onClick={() => setSrc(p)}
              >
                example {i + 1}
              </button>
            ))}
          </div>
          {error && <div className="error-text">{error}</div>}
          <pre className="grammar-view mono" style={{ margin: 0, fontSize: 12 }}>{`query  = { clause } ;
clause = "where" cond { ("and"|"or") cond }
       | "select" field { "," field }
       | "sort" field [ "asc" | "desc" ]
       | "limit" number ;
cond   = field op value ;`}</pre>
        </>
      }
    >
      <div className="figure-stack">
        <table className="data-table">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {out.map((r, i) => (
              <tr key={i}>
                {cols.map((c) => (
                  <td key={c}>{r[c]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {q && (
          <div className="split">
            <div>
              <div className="panel-title">AST</div>
              <TreeView tree={queryTree(q)} levelGap={40} />
            </div>
            <div>
              <div className="panel-title">Compiled to JavaScript</div>
              <pre className="grammar-view mono" style={{ margin: 0, fontSize: 12, whiteSpace: 'pre-wrap' }}>
                {toJs(q)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </Figure>
  )
}
