import { useState, type ReactNode } from 'react'
import { M } from '@core/ui/M'
import { freeVars, parse, type Expr } from '../lib/lang'
import { Figure, Segmented } from '@core/viz/Figure'

const PRESETS = {
  shadowing: 'let x = 1 in let y = x + 1 in let x = y * 10 in x + y',
  'free var': 'let a = 2 in (let b = a * a in b + a) + b',
  'if/let': 'let n = 5 in if n < 3 then n else let n = n - 3 in n * n',
}
type Key = keyof typeof PRESETS
const COLORS = ['var(--c1)', 'var(--c3)', 'var(--c4)', 'var(--c2)', '#d6409f']

interface Binder {
  name: string
  id: number
  color: string
}

export function ScopeViz() {
  const [src, setSrc] = useState(PRESETS.shadowing)
  const [sel, setSel] = useState<number | null>(null)
  let e: Expr | undefined
  let error: string | undefined
  try {
    e = parse(src)
  } catch (err) {
    error = (err as Error).message
  }
  let n = 0
  const render = (x: Expr, env: Binder[]): ReactNode => {
    const wrap = (y: Expr) => (y.k === 'num' || y.k === 'bool' || y.k === 'var' ? render(y, env) : <>({render(y, env)})</>)
    switch (x.k) {
      case 'num':
      case 'bool':
        return <span>{String(x.v)}</span>
      case 'var': {
        const b = [...env].reverse().find((v) => v.name === x.name)
        return (
          <button
            className={`scope-var ${b ? '' : 'is-free'} ${b && b.id === sel ? 'is-on' : ''}`}
            style={{ '--sc': b?.color } as React.CSSProperties}
            onClick={() => setSel(b?.id ?? null)}
            title={b ? 'bound' : 'free'}
          >
            {x.name}
          </button>
        )
      }
      case 'bin':
        return (
          <>
            {wrap(x.l)} {x.op} {wrap(x.r)}
          </>
        )
      case 'if':
        return (
          <>
            <b>if</b> {render(x.c, env)} <b>then</b> {render(x.t, env)} <b>else</b> {render(x.e, env)}
          </>
        )
      case 'let': {
        const b: Binder = { name: x.name, id: x.id, color: COLORS[n++ % COLORS.length] }
        const on = sel === x.id
        return (
          <>
            <b>let</b>{' '}
            <button
              className={`scope-binder ${on ? 'is-on' : ''}`}
              style={{ '--sc': b.color } as React.CSSProperties}
              onClick={() => setSel(x.id)}
            >
              {x.name}
            </button>{' '}
            = {render(x.value, env)} <b>in</b>{' '}
            <span className={`scope-box ${on ? 'is-on' : ''}`} style={{ '--sc': b.color } as React.CSSProperties}>
              {render(x.body, [...env, b])}
            </span>
          </>
        )
      }
    }
  }
  const fv = e ? freeVars(e) : []
  return (
    <Figure
      caption="Click any variable to jump to the let that binds it. The box shows that binder's scope: the region where the name refers to it. An inner let with the same name shadows the outer one. Dashed red marks a free variable, one with no binder at all."
      controls={
        <>
          <Segmented
            options={Object.keys(PRESETS) as Key[]}
            value={(Object.keys(PRESETS) as Key[]).find((k) => PRESETS[k] === src) ?? ('' as Key)}
            onChange={(k) => (setSrc(PRESETS[k]), setSel(null))}
          />
          <textarea className="field" rows={3} value={src} onChange={(ev) => (setSrc(ev.target.value), setSel(null))} />
          <M>{fv.length ? `FV(e) = \\{${fv.join(', ')}\\}` : 'FV(e) = \\emptyset'}</M>
          {fv.length > 0 && <span className="verdict bad">open term: {fv.join(', ')} unbound</span>}
          {e && !fv.length && <span className="verdict ok">closed term</span>}
        </>
      }
    >
      <div className="scope-code">{error ? <span className="error-text">{error}</span> : e && render(e, [])}</div>
    </Figure>
  )
}
