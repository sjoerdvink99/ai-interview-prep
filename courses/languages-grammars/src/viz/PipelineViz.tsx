import { useState, type ReactNode } from 'react'
import { compile, execute, lex, parse, toTree, typeOf, type Expr, type Instr, type Token } from '../lib/lang'
import { Figure } from '@core/viz/Figure'
import { TreeView } from './TreeView'

const TOKEN_COLOR: Record<Token['type'], string> = {
  num: 'var(--ok)',
  id: 'var(--nt)',
  kw: 'var(--active)',
  op: 'var(--t)',
  punct: 'var(--muted)',
}

export function Stage({ n, title, sub, bad, children }: { n: number; title: string; sub: string; bad?: boolean; children: ReactNode }) {
  return (
    <section className={`stage ${bad ? 'is-bad' : ''}`}>
      <header>
        <span>{n}</span>
        <b>{title}</b>
        <small>{sub}</small>
      </header>
      {children}
    </section>
  )
}

export function PipelineViz() {
  const [src, setSrc] = useState('let r = 3 in if r < 5 then r * r + 1 else 0')
  let tokens: Token[] | undefined
  let ast: Expr | undefined
  let code: Instr[] | undefined
  let fail: { stage: number; msg: string } | undefined
  try {
    tokens = lex(src)
    try {
      ast = parse(src)
    } catch (e) {
      fail = { stage: 3, msg: (e as Error).message }
    }
  } catch (e) {
    fail = { stage: 2, msg: (e as Error).message }
  }
  const typed = ast ? typeOf(ast) : undefined
  if (typed && !typed.type) fail = { stage: 4, msg: 'type error' }
  if (ast && !fail) code = compile(ast)
  const final = code ? execute(code).at(-1) : undefined
  const failAt = fail?.stage ?? 99
  return (
    <Figure caption="One program through every phase. Edit it and watch where things break: a lexical error stops at stage 2, a syntax error at 3, a type error at 4.">
      <div className="figure-stack">
        <Stage n={1} title="Source" sub="a string of characters">
          <input className="field" value={src} onChange={(e) => setSrc(e.target.value)} />
        </Stage>
        <Stage n={2} title="Lexing" sub="characters → tokens" bad={failAt === 2}>
          {tokens ? (
            <div className="token-chips">
              {tokens.map((t, i) => (
                <span key={i} className="token" style={{ '--tc': TOKEN_COLOR[t.type] } as React.CSSProperties}>
                  {t.text}
                  <small>{t.type}</small>
                </span>
              ))}
            </div>
          ) : (
            <div className="error-text">{fail?.msg}</div>
          )}
        </Stage>
        <Stage n={3} title="Parsing" sub="tokens → abstract syntax tree" bad={failAt === 3}>
          {ast ? (
            <TreeView tree={toTree(ast)} levelGap={40} maxWidth={520} />
          ) : (
            failAt <= 3 && <div className="error-text">{failAt === 3 ? fail?.msg : 'skipped'}</div>
          )}
        </Stage>
        <Stage n={4} title="Type checking" sub="AST → ∅ ⊢ e : τ" bad={failAt === 4}>
          {typed && <div className="mono">{typed.type ? `∅ ⊢ e : ${typed.type}` : findError(typed.d)}</div>}
        </Stage>
        <Stage n={5} title="Code generation" sub="AST → stack-machine bytecode">
          {code && (
            <div className="code-list">
              {code.map((c, i) => (
                <div key={i}>
                  <span className="pc">{i}</span>
                  <span className="op">{c.op}</span>
                  <span>{c.arg ?? ''}</span>
                </div>
              ))}
            </div>
          )}
        </Stage>
        <Stage n={6} title="Execution" sub="bytecode → value">
          {final && <span className={`verdict ${final.error ? 'bad' : 'ok'}`}>{final.error ?? `result = ${final.stack[0]}`}</span>}
        </Stage>
      </div>
    </Figure>
  )
}

function findError(d: { error?: string; premises: { error?: string; premises: unknown[] }[] }): string {
  for (const p of d.premises) {
    const inner = findError(p as typeof d)
    if (inner) return inner
  }
  return d.error ?? ''
}
