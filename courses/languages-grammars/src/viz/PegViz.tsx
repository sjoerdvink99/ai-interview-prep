import { useState } from 'react'
import { parseAll, type Grammar, type Production } from '../lib/grammar'
import { parsePeg, runPeg, showPeg, type Peg } from '../lib/peg'
import { Figure, Segmented } from '@core/viz/Figure'

const PRESETS = {
  'a / ab': { peg: 'S <- "a" / "ab"', input: 'ab' },
  'ab / a': { peg: 'S <- "ab" / "a"', input: 'ab' },
  'nested ( )': { peg: 'P <- "(" P ")" P / ""', input: '(()())' },
  'greedy *': { peg: 'S <- A* "a"\nA <- "a"', input: 'aaa' },
}
type Key = keyof typeof PRESETS

function toCfg(rules: Record<string, Peg>): Grammar | undefined {
  const productions: Production[] = []
  const alts = (e: Peg): string[][] | undefined => {
    if (e.k === 'choice') {
      const parts = e.items.map(alts)
      return parts.every(Boolean) ? parts.flatMap((p) => p!) : undefined
    }
    const out: string[] = []
    for (const x of e.k === 'seq' ? e.items : [e]) {
      if (x.k === 'lit') out.push(...x.s)
      else if (x.k === 'ref') out.push(x.name)
      else if (x.k === 'star') {
        const inner = alts(x.e)
        if (!inner) return undefined
        const name = `(${showPeg(x.e)})*`
        if (!productions.some((p) => p.lhs === name))
          productions.push(...inner.map((rhs) => ({ lhs: name, rhs: [...rhs, name] })), { lhs: name, rhs: [] })
        out.push(name)
      } else return undefined
    }
    return [out]
  }
  for (const [lhs, e] of Object.entries(rules)) {
    const a = alts(e)
    if (!a) return undefined
    productions.push(...a.map((rhs) => ({ lhs, rhs })))
  }
  const nonterminals = [...new Set([...Object.keys(rules), ...productions.map((p) => p.lhs)])]
  const terminals = [...new Set(productions.flatMap((p) => p.rhs.filter((s) => !nonterminals.includes(s))))]
  return { start: nonterminals[0], nonterminals, terminals, productions }
}

export function PegViz() {
  const [peg, setPeg] = useState(PRESETS['a / ab'].peg)
  const [input, setInput] = useState('ab')
  let out
  try {
    const rules = parsePeg(peg)
    const start = Object.keys(rules)[0]
    const res = runPeg(rules, start, input)
    const cfg = toCfg(rules)
    out = { res, cfg: cfg ? parseAll(cfg, [...input], 1).length > 0 : undefined }
  } catch (e) {
    out = { error: (e as Error).message }
  }
  const key = (Object.keys(PRESETS) as Key[]).find((k) => PRESETS[k].peg === peg)
  return (
    <Figure
      caption="A PEG's choice e₁ / e₂ is ordered: try e₁, and if it succeeds, commit and never come back for e₂. A CFG's choice e₁ | e₂ is a set: any alternative that leads to a full parse counts. Same notation, different meaning."
      controls={
        <>
          <Segmented
            options={Object.keys(PRESETS) as Key[]}
            value={key ?? ('' as Key)}
            onChange={(k) => (setPeg(PRESETS[k].peg), setInput(PRESETS[k].input))}
          />
          <textarea className="field" rows={3} value={peg} onChange={(e) => setPeg(e.target.value)} />
          <input className="field" value={input} onChange={(e) => setInput(e.target.value)} />
          {'error' in out ? (
            <div className="error-text">{out.error}</div>
          ) : (
            <>
              <span className={`verdict ${out.res.accepted ? 'ok' : 'bad'}`}>
                PEG: {out.res.accepted ? 'accepts' : out.res.end === null ? 'fails' : `stops at ${out.res.end}, input left over`}
              </span>
              <span className={`verdict ${out.cfg === undefined ? '' : out.cfg ? 'ok' : 'bad'}`}>
                CFG reading: {out.cfg === undefined ? 'uses PEG-only operators' : out.cfg ? 'accepts' : 'rejects'}
              </span>
            </>
          )}
        </>
      }
    >
      <div className="trace-list" style={{ maxHeight: 340, width: '100%' }}>
        {'res' in out &&
          out.res.trace.map((s, i) => (
            <div key={i} style={{ paddingLeft: s.depth * 18 }}>
              <span className={s.end === null ? 'bad' : 'ok'}>{s.end === null ? '✗' : '✓'}</span> {s.expr}{' '}
              <span className="muted">@{s.at}</span>
              {s.end !== null && (
                <span className="muted">
                  {' '}
                  → {s.end} “{input.slice(s.at, s.end)}”
                </span>
              )}
            </div>
          ))}
      </div>
    </Figure>
  )
}
