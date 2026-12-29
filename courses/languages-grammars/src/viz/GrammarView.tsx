import { EPS, type Grammar, type Production } from '../lib/grammar'

export function Sym({ s, g }: { s: string; g?: Grammar }) {
  const nt = g ? g.nonterminals.includes(s) : /^[A-Z]/.test(s)
  return <span className={s === EPS ? 'sym-eps' : nt ? 'sym-nt' : 'sym-t'}>{s}</span>
}

export function GrammarView({ g, active, onPick }: { g: Grammar; active?: Production; onPick?: (p: Production) => void }) {
  return (
    <div className="grammar-view">
      {g.nonterminals.map((a) => (
        <div key={a} className="grammar-line">
          <Sym s={a} g={g} />
          <span className="arrow">→</span>
          {g.productions
            .filter((p) => p.lhs === a)
            .map((p, i) => (
              <span key={i}>
                {i > 0 && <span className="bar">|</span>}
                <button className={`alt ${p === active ? 'is-active' : ''}`} disabled={!onPick} onClick={() => onPick?.(p)}>
                  {p.rhs.length ? p.rhs.map((s, j) => <Sym key={j} s={s} g={g} />) : <Sym s={EPS} />}
                </button>
              </span>
            ))}
        </div>
      ))}
    </div>
  )
}
