import { useState } from 'react'
import { scan, type LexRule } from '../lib/lexer'
import { Figure, Segmented } from '@core/viz/Figure'

const BASE: LexRule[] = [
  { name: 'ws', pattern: '\\s+', skip: true },
  { name: 'comment', pattern: '//[^\\n]*', skip: true },
  { name: 'kw', pattern: 'if|else|while|return' },
  { name: 'id', pattern: '[A-Za-z_]\\w*' },
  { name: 'num', pattern: '\\d+(\\.\\d+)?' },
  { name: 'op', pattern: '<=|>=|==|!=|[<>=+\\-*/]' },
  { name: 'punct', pattern: '[(){};,]' },
]

const COLOR: Record<string, string> = { kw: 'var(--active)', id: 'var(--nt)', num: 'var(--ok)', op: 'var(--t)', punct: 'var(--muted)' }

export function LexerViz() {
  const [src, setSrc] = useState('if (iffy <= 10) { return x1 * 2.5; } // done')
  const [mode, setMode] = useState<'longest' | 'first'>('longest')
  const [order, setOrder] = useState<'kw first' | 'id first'>('kw first')
  const [pick, setPick] = useState(1)
  const rules = order === 'kw first' ? BASE : [BASE[0], BASE[1], BASE[3], BASE[2], ...BASE.slice(4)]
  const { tokens, error } = scan(src, rules, mode)
  const t = tokens[Math.min(pick, tokens.length - 1)]
  return (
    <Figure
      caption="The lexer reads characters and emits ⟨type, lexeme⟩ tokens, using one regular expression per token type. Click a token to see every rule that matched at that position. Switch the strategy and the rule order to see why lexers use maximal munch with rule priority."
      controls={
        <>
          <Segmented
            options={
              [
                { value: 'longest', label: 'maximal munch' },
                { value: 'first', label: 'first match' },
              ] as { value: 'longest' | 'first'; label: string }[]
            }
            value={mode}
            onChange={setMode}
          />
          <Segmented options={['kw first', 'id first'] as const} value={order} onChange={setOrder} />
          <table className="grid-table">
            <tbody>
              {rules.map((r) => (
                <tr key={r.name} className={t?.candidates.some((c) => c.name === r.name) ? 'is-active' : ''}>
                  <td style={{ color: COLOR[r.name] }}>{r.name}</td>
                  <td style={{ overflowWrap: 'anywhere' }}>{r.pattern}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      }
    >
      <div className="figure-stack">
        <input className="field" value={src} onChange={(e) => setSrc(e.target.value)} />
        <div className="token-chips">
          {tokens.map((tk, i) => (
            <button
              key={i}
              className="token"
              style={{ '--tc': COLOR[tk.type], outline: tk === t ? '2px solid var(--active)' : undefined } as React.CSSProperties}
              onClick={() => setPick(i)}
            >
              {tk.text}
              <small>{tk.type}</small>
            </button>
          ))}
        </div>
        {error && (
          <div className="error-text">
            lexical error at {error.at + 1}: no rule matches '{error.char}'
          </div>
        )}
        {t && (
          <div className="formula" style={{ textAlign: 'left' }}>
            At position {t.at + 1}, these rules match:{' '}
            {t.candidates.map((c) => (
              <span key={c.name} className="mono" style={{ marginRight: 10, color: COLOR[c.name] }}>
                {c.name}: “{src.slice(t.at, t.at + c.length)}”
              </span>
            ))}
            → chose <b className="mono">{t.type}</b>
          </div>
        )}
      </div>
    </Figure>
  )
}
