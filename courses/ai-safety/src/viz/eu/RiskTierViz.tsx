import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Answers = { banned: boolean; annexI: boolean; annexIII: boolean; narrow: boolean; transparency: boolean }

const CASES: { name: string; answers: Answers }[] = [
  { name: 'spam filter', answers: { banned: false, annexI: false, annexIII: false, narrow: false, transparency: false } },
  { name: 'customer-service chatbot', answers: { banned: false, annexI: false, annexIII: false, narrow: false, transparency: true } },
  { name: 'image generator', answers: { banned: false, annexI: false, annexIII: false, narrow: false, transparency: true } },
  { name: 'CV-ranking tool', answers: { banned: false, annexI: false, annexIII: true, narrow: false, transparency: false } },
  { name: 'tool that formats CVs', answers: { banned: false, annexI: false, annexIII: true, narrow: true, transparency: false } },
  { name: 'AI in an insulin pump', answers: { banned: false, annexI: true, annexIII: false, narrow: false, transparency: false } },
  { name: 'credit-scoring chatbot', answers: { banned: false, annexI: false, annexIII: true, narrow: false, transparency: true } },
  { name: 'city social-scoring system', answers: { banned: true, annexI: false, annexIII: false, narrow: false, transparency: false } },
]

const QUESTIONS: { key: keyof Answers; label: string }[] = [
  { key: 'banned', label: 'On the Article 5 list of banned practices?' },
  { key: 'annexI', label: 'Safety component of a product under EU safety law (Annex I)?' },
  { key: 'annexIII', label: 'Used in an Annex III area (hiring, credit, education, …)?' },
  { key: 'narrow', label: 'Only a narrow or preparatory task, with no profiling?' },
  { key: 'transparency', label: 'Talks to people or generates content?' },
]

const TIERS = [
  { id: 'banned', name: 'unacceptable: banned', ref: 'Article 5', color: C.rose },
  { id: 'high', name: 'high risk: strict duties', ref: 'Art. 6, Annexes I and III', color: C.orange },
  { id: 'limited', name: 'limited risk: transparency', ref: 'Article 50', color: C.blue },
  { id: 'minimal', name: 'minimal risk: no new duties', ref: 'games, spam filters, search', color: C.muted },
] as const

type Tier = (typeof TIERS)[number]['id']

const classify = (a: Answers): { tier: Tier; date: string; why: string } => {
  if (a.banned) return { tier: 'banned', date: 'banned since 2 Feb 2025', why: 'Article 5 prohibition' }
  if (a.annexI) return { tier: 'high', date: '2 Aug 2028', why: 'Annex I product, via Article 6(1)' }
  if (a.annexIII && !a.narrow) return { tier: 'high', date: '2 Dec 2027', why: 'Annex III area, via Article 6(2)' }
  if (a.transparency) return { tier: 'limited', date: '2 Aug 2026', why: 'Article 50 transparency' }
  if (a.annexIII) return { tier: 'minimal', date: 'none (document the assessment)', why: 'Article 6(3) filter' }
  return { tier: 'minimal', date: 'none beyond AI literacy', why: 'no specific rules' }
}

const W = 460
const H = 310
const TOP = 20
const BASE = 300
const APEX_X = 130
const HALF = 120
const LABEL_X = 266

export function RiskTierViz() {
  const [pick, setPick] = useState(3)
  const [answers, setAnswers] = useState<Answers>(CASES[3].answers)
  const result = classify(answers)
  const tier = TIERS.find((t) => t.id === result.tier)!
  const alsoLimited = answers.transparency && result.tier === 'high'
  const band = (BASE - TOP) / TIERS.length
  const xAt = (y: number) => ((y - TOP) / (BASE - TOP)) * HALF

  const choose = (i: number) => {
    setPick(i)
    setAnswers(CASES[i].answers)
  }

  return (
    <Figure
      caption="The AI Act sorts AI systems by what they are used for, not by how they work. Pick a use case to load its answers, or change the answers yourself. A system is banned if it is on the Article 5 list; high-risk if it is part of a regulated product (Annex I) or used in an Annex III area, unless the Article 6(3) filter applies; and subject to transparency duties if it interacts with people or generates content. A high-risk chatbot gets both sets of duties. General-purpose models sit on a separate track, outside the pyramid. Dates are those after the 2026 Digital Omnibus."
      controls={
        <>
          <ControlLabel>Use case</ControlLabel>
          <div className="chip-row">
            {CASES.map((c, i) => (
              <button
                key={c.name}
                className="chip"
                aria-pressed={pick === i}
                style={{ '--accent': C.blue } as React.CSSProperties}
                onClick={() => choose(i)}
              >
                {c.name}
              </button>
            ))}
          </div>
          <Divider />
          <ControlLabel>Questions</ControlLabel>
          {QUESTIONS.map((q) => (
            <Toggle key={q.key} label={q.label} checked={answers[q.key]} onChange={(v) => setAnswers({ ...answers, [q.key]: v })} />
          ))}
          <Divider />
          <Readout label="tier" value={tier.name.split(':')[0] + (alsoLimited ? ' + transparency' : '')} color={tier.color} />
          <Readout label="because" value={result.why} />
          <Readout label="duties apply" value={result.date} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {TIERS.map((t, i) => {
          const y0 = TOP + i * band
          const y1 = y0 + band
          const on = t.id === result.tier || (alsoLimited && t.id === 'limited')
          const pts = [
            [APEX_X - xAt(y0), y0],
            [APEX_X + xAt(y0), y0],
            [APEX_X + xAt(y1), y1],
            [APEX_X - xAt(y1), y1],
          ]
            .map((p) => p.join(','))
            .join(' ')
          return (
            <g key={t.id}>
              <polygon points={pts} fill={t.color} opacity={on ? 0.85 : 0.15} stroke={t.color} strokeWidth={on ? 2.5 : 1} />
              <text className="viz-word" x={LABEL_X} y={y0 + band / 2} fill={on ? t.color : C.muted}>
                {t.name}
              </text>
              <text className="viz-text" x={LABEL_X} y={y0 + band / 2 + 16} fill={C.muted}>
                {t.ref}
              </text>
            </g>
          )
        })}
        <rect x={0} y={TOP} width={100} height={52} rx={8} fill="none" stroke={C.violet} strokeDasharray="4 4" />
        <text className="viz-text" x={8} y={TOP + 20} fill={C.violet}>
          general-purpose
        </text>
        <text className="viz-text" x={8} y={TOP + 38} fill={C.violet}>
          models: own track
        </text>
      </svg>
    </Figure>
  )
}
