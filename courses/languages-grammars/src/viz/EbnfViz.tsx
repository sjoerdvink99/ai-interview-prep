import { useMemo, useState } from 'react'
import { parseEbnf, toBnf } from '../lib/ebnf'
import { Figure, Segmented } from '@core/viz/Figure'
import { Railroad } from './Railroad'

const PRESETS = {
  arithmetic:
    'expr   = term { ("+" | "-") term } ;\nterm   = factor { ("*" | "/") factor } ;\nfactor = number | "(" expr ")" ;\nnumber = digit { digit } ;\ndigit  = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" ;',
  json: 'value  = object | array | "string" | "number" | "true" | "false" | "null" ;\nobject = "{" [ pair { "," pair } ] "}" ;\npair   = "string" ":" value ;\narray  = "[" [ value { "," value } ] "]" ;',
  command:
    'command = verb object [ filter ] ;\nverb    = "show" | "hide" | "highlight" ;\nobject  = "nodes" | "edges" ;\nfilter  = "where" attr ( ">" | "<" ) "num" { "and" attr ( ">" | "<" ) "num" } ;\nattr    = "degree" | "weight" ;',
}
type Key = keyof typeof PRESETS

export function EbnfViz() {
  const [src, setSrc] = useState(PRESETS.arithmetic)
  const parsed = useMemo(() => {
    try {
      const rules = parseEbnf(src)
      return { rules, bnf: toBnf(rules), error: undefined }
    } catch (e) {
      return { rules: [], bnf: [], error: (e as Error).message }
    }
  }, [src])
  const key = (Object.keys(PRESETS) as Key[]).find((k) => PRESETS[k] === src)
  return (
    <Figure
      caption="Write EBNF on the left. Each rule becomes a railroad diagram: any path you can follow from left to right spells a valid phrase. Below is the same grammar in plain BNF, with helper nonterminals standing in for { } and [ ]."
      controls={
        <>
          <Segmented options={Object.keys(PRESETS) as Key[]} value={key ?? ('' as Key)} onChange={(k) => setSrc(PRESETS[k])} />
          <textarea className="field" rows={8} value={src} onChange={(e) => setSrc(e.target.value)} />
          {parsed.error && <div className="error-text">{parsed.error}</div>}
          <div className="legend">
            <span>
              <i style={{ background: 'var(--t)' }} />
              terminal
            </span>
            <span>
              <i style={{ background: 'var(--nt)' }} />
              nonterminal
            </span>
          </div>
        </>
      }
    >
      <div className="figure-stack">
        {parsed.rules.map((r) => (
          <Railroad key={r.name} name={r.name} body={r.body} />
        ))}
        <div>
          <div className="panel-title">Desugared to BNF</div>
          <div className="grammar-view mono">
            {parsed.bnf.map((r) => (
              <div key={r.lhs} className="grammar-line" style={{ opacity: r.helper ? 0.75 : 1 }}>
                <span className="sym-nt">⟨{r.lhs}⟩</span>
                <span className="arrow">::=</span>
                {r.alts.map((a, i) => (
                  <span key={i}>
                    {i > 0 && <span className="bar">|</span>}
                    {a.length ? (
                      a.map((s, j) => (
                        <span key={j} className={s.startsWith('"') ? 'sym-t' : 'sym-nt'}>
                          {s.startsWith('"') ? s : `⟨${s}⟩`}{' '}
                        </span>
                      ))
                    ) : (
                      <span className="sym-eps">ε</span>
                    )}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Figure>
  )
}
