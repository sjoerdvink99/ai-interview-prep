import { useState } from 'react'
import { M } from '@core/ui/M'
import { firstFollow, parseGrammar } from '../lib/grammar'
import { Figure } from '@core/viz/Figure'
import { GrammarView } from './GrammarView'
import { GRAMMARS } from './grammars'
import { Stepper } from './Stepper'

export function FirstFollowViz() {
  const g = parseGrammar(GRAMMARS.ll)
  const ff = firstFollow(g)
  const [step, setStep] = useState(ff.rounds.length - 1)
  const r = ff.rounds[step]
  const prev = ff.rounds[step - 1]
  const cell = (now: string[], before: string[] | undefined) => (
    <>
      {now.map((x) => (
        <span key={x} className={before && !before.includes(x) ? 'new-entry' : ''}>
          {x}{' '}
        </span>
      ))}
    </>
  )
  return (
    <Figure
      caption="Both sets are computed by repeating the rules until nothing changes, which is a fixpoint. Step through the rounds: new entries light up green. FIRST is finished before FOLLOW starts."
      controls={
        <>
          <GrammarView g={g} />
          <div className="panel-title">Phase: {r.phase}</div>
          {r.phase === 'FIRST' ? (
            <M block>{'A \\to X_1 \\cdots X_n:\\ \\text{FIRST}(A) \\mathrel{\\cup}= \\text{FIRST}(X_1 \\cdots X_n)'}</M>
          ) : (
            <M block>
              {
                'A \\to \\alpha B \\beta:\\ \\text{FOLLOW}(B) \\mathrel{\\cup}= \\text{FIRST}(\\beta) \\cup \\big(\\text{FOLLOW}(A) \\text{ if } \\beta \\Rightarrow^* \\varepsilon\\big)'
              }
            </M>
          )}
        </>
      }
    >
      <div className="figure-stack">
        <table className="grid-table">
          <thead>
            <tr>
              <th>A</th>
              <th>nullable?</th>
              <th>FIRST(A)</th>
              <th>FOLLOW(A)</th>
            </tr>
          </thead>
          <tbody>
            {g.nonterminals.map((a) => (
              <tr key={a}>
                <td className="sym-nt">{a}</td>
                <td className={prev && !prev.nullable.includes(a) && r.nullable.includes(a) ? 'is-new' : ''}>
                  {r.nullable.includes(a) ? 'yes' : ''}
                </td>
                <td>{cell(r.first[a], prev?.first[a])}</td>
                <td>{r.phase === 'FOLLOW' ? cell(r.follow[a], prev?.phase === 'FOLLOW' ? prev.follow[a] : undefined) : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Stepper step={step} max={ff.rounds.length - 1} onChange={setStep} label={`round ${step}`} />
      </div>
    </Figure>
  )
}
