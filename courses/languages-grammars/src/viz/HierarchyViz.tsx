import { useState } from 'react'
import { M } from '@core/ui/M'
import { Figure } from '@core/viz/Figure'

const LEVELS = [
  {
    type: 3,
    name: 'Regular',
    rule: 'A \\to aB \\mid a \\mid \\varepsilon',
    machine: 'Finite automaton (DFA / NFA)',
    memory: 'none beyond the current state',
    use: 'tokens, search patterns, input validation',
  },
  {
    type: 2,
    name: 'Context-free',
    rule: 'A \\to \\gamma',
    machine: 'Pushdown automaton',
    memory: 'one stack',
    use: 'programming-language syntax, JSON, most DSLs, structured LLM output',
  },
  {
    type: 1,
    name: 'Context-sensitive',
    rule: '\\alpha A \\beta \\to \\alpha \\gamma \\beta,\\ \\gamma \\neq \\varepsilon',
    machine: 'Linear-bounded automaton',
    memory: 'a tape as long as the input',
    use: '“declare before use”, matching counts across three parts',
  },
  {
    type: 0,
    name: 'Recursively enumerable',
    rule: '\\alpha \\to \\beta',
    machine: 'Turing machine',
    memory: 'unbounded tape',
    use: 'anything computable, but membership may never terminate',
  },
]

const EXAMPLES = [
  { label: 'a*b*', level: 0, why: 'A three-state DFA: read a’s, then b’s, and go to a dead state if an a follows a b.' },
  { label: 'ends with ab', level: 0, why: 'You only need to remember the last two symbols.' },
  { label: 'aⁿbⁿ', level: 1, why: 'Matching counts needs a stack. The pumping lemma shows no DFA can do it.' },
  { label: 'balanced ( )', level: 1, why: 'Nesting is exactly what a stack (or a recursive grammar) is for.' },
  { label: 'aⁿbⁿcⁿ', level: 2, why: 'One stack can match two counts, not three. The CFL pumping lemma proves this.' },
  { label: 'ww (copy)', level: 2, why: 'A stack reverses, so it can check wwᴿ but not ww.' },
  {
    label: 'halting programs',
    level: 3,
    why: 'Semi-decidable: you can confirm “halts” by running the program, but never confirm “loops forever”.',
  },
]

export function HierarchyViz() {
  const [pick, setPick] = useState(2)
  const ex = EXAMPLES[pick]
  const W = 520
  return (
    <Figure
      caption="Each class strictly contains the one inside it. Click a language to see the smallest class it belongs to, the grammar form that generates it and the machine that recognizes it."
      controls={
        <>
          <div className="token-chips">
            {EXAMPLES.map((e, i) => (
              <button
                key={e.label}
                className="token"
                style={{ '--tc': i === pick ? 'var(--active)' : 'var(--faint)' } as React.CSSProperties}
                onClick={() => setPick(i)}
              >
                {e.label}
              </button>
            ))}
          </div>
          <div className="formula" style={{ textAlign: 'left' }}>
            <b>{ex.label}</b> is {LEVELS[ex.level].name.toLowerCase()}
            {ex.level > 0 && <> but not {LEVELS[ex.level - 1].name.toLowerCase()}</>}. {ex.why}
          </div>
          <div className="hierarchy-card">
            <M>{LEVELS[ex.level].rule}</M>
            <div>{LEVELS[ex.level].machine}</div>
            <small>memory: {LEVELS[ex.level].memory}</small>
            <small>used for: {LEVELS[ex.level].use}</small>
          </div>
          <M>{'\\mathcal{L}_3 \\subsetneq \\mathcal{L}_2 \\subsetneq \\mathcal{L}_1 \\subsetneq \\mathcal{L}_0'}</M>
        </>
      }
    >
      <svg className="hierarchy" viewBox={`0 0 ${W} 380`} style={{ maxWidth: W }}>
        {[...LEVELS].reverse().map((l, ri) => {
          const i = 3 - ri
          const inset = ri * 34
          const on = i === ex.level
          return (
            <g key={l.type}>
              <rect
                x={inset + 2}
                y={inset * 1.05 + 2}
                width={W - 2 * inset - 4}
                height={376 - inset * 2.1}
                rx={18}
                fill={on ? 'color-mix(in srgb, var(--active) 14%, var(--surface))' : i % 2 ? 'var(--surface-2)' : 'var(--surface)'}
                stroke={on ? 'var(--active)' : 'var(--faint)'}
                strokeWidth={on ? 2.2 : 1.2}
              />
              <text
                x={inset + 16}
                y={inset * 1.05 + 22}
                className="viz-text"
                style={{ fontWeight: 650, fill: on ? 'var(--active)' : 'var(--ink-2)' }}
              >
                Type {l.type} · {l.name}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
