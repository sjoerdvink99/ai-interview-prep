import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const STAGES = ['data', 'pre-train', 'post-train', 'evaluate', 'deploy', 'monitor']
const ACTORS = ['compute provider', 'model developer', 'downstream provider', 'deployer', 'end user', 'affected people'] as const
const ACTIONS = [
  { key: 'p', label: 'prevent', color: C.aqua },
  { key: 'd', label: 'detect', color: C.orange },
  { key: 'r', label: 'remedy', color: C.violet },
] as const

type Actor = (typeof ACTORS)[number]
type Cell = { p?: boolean; d?: boolean; r?: boolean; note: string }
type Harm = {
  id: string
  label: string
  stages: number[]
  law: string
  cells: Partial<Record<Actor, Cell>>
  open?: Partial<Record<Actor, Cell>>
}

const HARMS: Harm[] = [
  {
    id: 'hiring',
    label: 'biased hiring screen',
    stages: [0, 4],
    law: 'EU: provider + deployer (high-risk)',
    cells: {
      'model developer': { p: true, d: true, note: 'curate data, test for bias' },
      'downstream provider': { p: true, d: true, r: true, note: 'validate on job data, audit, fix' },
      deployer: { p: true, d: true, r: true, note: 'oversee, monitor outcomes, re-review' },
      'end user': { d: true, note: 'recruiter can spot odd rankings' },
      'affected people': { d: true, r: true, note: 'ask why, contest, complain' },
    },
  },
  {
    id: 'bio',
    label: 'bioweapon uplift',
    stages: [0, 2, 3],
    law: 'EU: GPAI provider (systemic risk)',
    cells: {
      'compute provider': { p: true, note: 'know-your-customer for big runs' },
      'model developer': { p: true, d: true, r: true, note: 'filter data, refuse, classify, ban' },
      'downstream provider': { p: true, d: true, note: 'keep safeguards, watch usage' },
      'end user': { note: 'here the end user is the threat' },
    },
    open: { 'model developer': { p: true, note: 'only before release: no recall later' } },
  },
  {
    id: 'nci',
    label: 'non-consensual deepfakes',
    stages: [2, 4],
    law: 'EU: provider marking, new ban; US: TAKE IT DOWN',
    cells: {
      'model developer': { p: true, d: true, note: 'filter training data, refuse, watermark' },
      'downstream provider': { p: true, d: true, r: true, note: 'block undressing features, ban users' },
      deployer: { d: true, r: true, note: 'platforms detect and take down' },
      'end user': { note: 'here the end user is the perpetrator' },
      'affected people': { d: true, r: true, note: 'report, demand removal, sue' },
    },
    open: { 'model developer': { p: true, note: 'safeguards can be fine-tuned away' } },
  },
  {
    id: 'cites',
    label: 'fake legal citations',
    stages: [1, 2, 4],
    law: 'courts sanction the lawyer, not the model',
    cells: {
      'model developer': { p: true, d: true, note: 'train for honesty, measure errors' },
      'downstream provider': { p: true, d: true, note: 'ground answers in real case law' },
      deployer: { p: true, d: true, note: 'firm policy, mandatory checks' },
      'end user': { p: true, d: true, note: 'lawyer verifies every citation' },
      'affected people': { d: true, r: true, note: 'opponent or judge spots it; sanctions' },
    },
  },
  {
    id: 'theft',
    label: 'stolen model weights',
    stages: [4],
    law: 'EU: GPAI systemic-risk security duty',
    cells: {
      'compute provider': { p: true, d: true, note: 'secure data centres, hardware' },
      'model developer': { p: true, d: true, note: 'access control, insider checks' },
    },
    open: { 'compute provider': { note: '' }, 'model developer': { note: 'nothing to steal: weights are public' } },
  },
  {
    id: 'teen',
    label: 'companion bot harms a teen',
    stages: [2, 4, 5],
    law: 'California SB 243 (companion bots)',
    cells: {
      'model developer': { p: true, d: true, note: 'train crisis handling, test it' },
      'downstream provider': { p: true, d: true, r: true, note: 'age checks, crisis protocol, referral' },
      deployer: { p: true, d: true, note: 'often the same company as the app' },
      'end user': { d: true, note: 'the teen may not recognise the risk' },
      'affected people': { d: true, r: true, note: 'parents notice, report, sue' },
    },
  },
]

const W = 560
const STRIP_Y = 10
const STAGE_W = W / STAGES.length
const HEAD_Y = 74
const ROW_Y = 88
const ROW = 40
const COL = [182, 222, 262]
const NOTE_X = 290
const H = ROW_Y + ACTORS.length * ROW + 6

export function ValueChainViz() {
  const [harmId, setHarmId] = useState('hiring')
  const [open, setOpen] = useState(false)
  const harm = HARMS.find((h) => h.id === harmId) ?? HARMS[0]
  const cellOf = (a: Actor): Cell => (open ? harm.open?.[a] : undefined) ?? harm.cells[a] ?? { note: '' }
  const count = (k: 'p' | 'd' | 'r') => ACTORS.filter((a) => cellOf(a)[k]).length

  return (
    <Figure
      caption="The AI value chain. Top: the lifecycle stages where this harm usually starts (highlighted). Below: each actor in the chain, and whether it is in a position to prevent the harm, detect it, or remedy it once it has happened. Pick a harm, then tick 'open weights' to see what changes when the developer publishes the weights instead of serving the model through an API. The assignments are simplified judgements, not legal advice."
      controls={
        <>
          <ControlLabel>harm</ControlLabel>
          <div className="chip-row">
            {HARMS.map((h) => (
              <button
                key={h.id}
                className="chip"
                aria-pressed={h.id === harmId}
                style={{ '--accent': C.rose } as React.CSSProperties}
                onClick={() => setHarmId(h.id)}
              >
                {h.label}
              </button>
            ))}
          </div>
          <Toggle label="released as open weights" checked={open} onChange={setOpen} />
          <Divider />
          <Readout label="actors who can prevent" value={count('p')} color={C.aqua} />
          <Readout label="actors who can detect" value={count('d')} color={C.orange} />
          <Readout label="actors who can remedy" value={count('r')} color={C.violet} />
          <Readout label="law puts the duty on" value={harm.law} color={C.blue} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {STAGES.map((s, i) => {
          const on = harm.stages.includes(i)
          return (
            <g key={s}>
              <rect
                x={i * STAGE_W + 2}
                y={STRIP_Y}
                width={STAGE_W - 4}
                height={30}
                rx={6}
                fill={on ? C.rose : C.faint}
                opacity={on ? 0.85 : 0.25}
              />
              <text
                className="viz-text"
                x={i * STAGE_W + STAGE_W / 2}
                y={STRIP_Y + 19}
                textAnchor="middle"
                fill={on ? 'var(--surface)' : C.muted}
              >
                {s}
              </text>
              {i < STAGES.length - 1 && <path d={`M${(i + 1) * STAGE_W - 3},${STRIP_Y + 11} l5,4 l-5,4 Z`} fill={C.muted} />}
            </g>
          )
        })}
        <text className="viz-text" x={0} y={STRIP_Y + 52} fill={C.muted}>
          where it usually starts
        </text>
        {ACTIONS.map((a, i) => (
          <text key={a.key} className="viz-text" x={COL[i]} y={HEAD_Y} textAnchor="middle" fill={a.color}>
            {a.label}
          </text>
        ))}
        {ACTORS.map((actor, r) => {
          const y = ROW_Y + r * ROW
          const cell = cellOf(actor)
          const any = cell.p || cell.d || cell.r
          return (
            <g key={actor}>
              <rect x={0} y={y} width={W} height={ROW - 6} rx={6} fill={any ? C.faint : 'none'} opacity={0.12} />
              <text className="viz-text" x={8} y={y + 21} fill={any ? C.ink : C.muted}>
                {actor}
              </text>
              {ACTIONS.map((a, i) => (
                <circle
                  key={a.key}
                  cx={COL[i]}
                  cy={y + 17}
                  r={8}
                  fill={cell[a.key] ? a.color : 'none'}
                  stroke={cell[a.key] ? a.color : C.faint}
                  strokeWidth={1.5}
                />
              ))}
              <text className="viz-text" x={NOTE_X} y={y + 21} fill={any ? C.ink : C.muted}>
                {cell.note || '—'}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
