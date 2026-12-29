import { useState } from 'react'
import { href } from '@core/router'
import { JURISDICTIONS } from '../../lib/jurisdictions'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Kind = 'comprehensive' | 'targeted' | 'soft'
type Year = '2023' | '2026'

interface Place {
  id: string
  name: string
  kind: Record<Year, Kind>
  at: Record<Year, [number, number]>
  note: string
}

const PLACES: Place[] = [
  {
    id: 'eu',
    name: 'EU',
    kind: { '2023': 'soft', '2026': 'comprehensive' },
    at: { '2023': [0.35, 0.9], '2026': [0.9, 0.9] },
    note: 'AI Act politically agreed in Dec 2023, in force since Aug 2024; bans, general-purpose model rules and enforcement now apply, high-risk rules from Dec 2027.',
  },
  {
    id: 'china',
    name: 'China',
    kind: { '2023': 'targeted', '2026': 'targeted' },
    at: { '2023': [0.82, 0.42], '2026': [0.88, 0.55] },
    note: 'Binding rules for each technology (recommendation, deep synthesis, generative AI, labelling, AI companions) with filing before launch; no single AI law.',
  },
  {
    id: 'korea',
    name: 'South Korea',
    kind: { '2023': 'soft', '2026': 'comprehensive' },
    at: { '2023': [0.14, 0.36], '2026': [0.6, 0.8] },
    note: 'AI Basic Act in force since 22 Jan 2026: high-impact AI, generative AI labels, a 10^26 FLOP safety tier; small fines after a grace period.',
  },
  {
    id: 'california',
    name: 'California',
    kind: { '2023': 'soft', '2026': 'targeted' },
    at: { '2023': [0.08, 0.14], '2026': [0.72, 0.22] },
    note: 'SB 53 binds a handful of frontier developers since Jan 2026, plus separate laws on deepfakes, chatbots and employment.',
  },
  {
    id: 'us',
    name: 'US federal',
    kind: { '2023': 'soft', '2026': 'soft' },
    at: { '2023': [0.45, 0.55], '2026': [0.2, 0.3] },
    note: 'EO 14110 (Oct 2023) imposed reporting duties; revoked in Jan 2025. Today: existing law, guidance and export controls, no AI statute.',
  },
  {
    id: 'uk',
    name: 'UK',
    kind: { '2023': 'soft', '2026': 'soft' },
    at: { '2023': [0.16, 0.7], '2026': [0.16, 0.68] },
    note: 'Five principles applied by existing regulators across all sectors; no general AI law, though tools for making intimate deepfakes are banned; testing through the AI Security Institute.',
  },
  {
    id: 'japan',
    name: 'Japan',
    kind: { '2023': 'soft', '2026': 'comprehensive' },
    at: { '2023': [0.1, 0.6], '2026': [0.3, 0.84] },
    note: 'AI Promotion Act (2025) covers all of AI but has no penalties: duties to cooperate, investigation of incidents, public naming.',
  },
  {
    id: 'canada',
    name: 'Canada',
    kind: { '2023': 'soft', '2026': 'soft' },
    at: { '2023': [0.2, 0.52], '2026': [0.06, 0.18] },
    note: 'In 2023 a broad AI bill (AIDA) and a voluntary code for generative AI; AIDA died in Jan 2025, and the 2026 national strategy relies on privacy and online-safety bills instead.',
  },
  {
    id: 'brazil',
    name: 'Brazil',
    kind: { '2023': 'soft', '2026': 'soft' },
    at: { '2023': [0.06, 0.44], '2026': [0.1, 0.55] },
    note: 'A broad, EU-style risk-based bill (PL 2338/2023) passed the Senate in Dec 2024 and was still awaiting a floor vote in the Chamber of Deputies in late Dec 2026.',
  },
  {
    id: 'india',
    name: 'India',
    kind: { '2023': 'soft', '2026': 'targeted' },
    at: { '2023': [0.04, 0.25], '2026': [0.5, 0.3] },
    note: 'No AI law; non-binding governance guidelines (2025) plus binding labelling and takedown rules for synthetic media in force since Feb 2026.',
  },
]

const KIND: Record<Kind, { label: string; color: string }> = {
  comprehensive: { label: 'one law covering most AI', color: C.blue },
  targeted: { label: 'binding rules for specific uses or models', color: C.violet },
  soft: { label: 'principles, guidance, existing law', color: C.muted },
}

const W = 460
const H = 340
const L = 30
const R = 12
const T = 14
const B = 34

const sx = (v: number) => L + v * (W - L - R)
const sy = (v: number) => T + (1 - v) * (H - T - B)

export function JurisdictionMapViz() {
  const [year, setYear] = useState<Year>('2026')
  const [trails, setTrails] = useState(false)
  const [pick, setPick] = useState('korea')
  const sel = PLACES.find((p) => p.id === pick)!
  const compare = JURISDICTIONS.find((j) => j.id === pick)
  const other: Year = year === '2026' ? '2023' : '2026'

  return (
    <Figure
      caption="Where national AI rules sit on two axes. Across: how binding they are, from voluntary principles to enforceable duties with penalties and pre-market checks. Up: how broad, from a few named models or uses to all AI in all sectors. Positions are this course’s judgement, not measurements, and a single dot hides a lot (the US federal dot ignores binding export controls; China’s ignores how far its rules reach in practice). Switch years to see how the map moved; tick the trails to see both at once."
      controls={
        <>
          <ControlLabel>Year</ControlLabel>
          <Segmented
            options={[
              { value: '2023', label: 'late 2023' },
              { value: '2026', label: 'late 2026' },
            ]}
            value={year}
            onChange={setYear}
          />
          <Toggle label="show movement between the two years" checked={trails} onChange={setTrails} />
          <Divider />
          <ControlLabel>Jurisdiction</ControlLabel>
          <div className="chip-row">
            {PLACES.map((p) => (
              <button
                key={p.id}
                className="chip"
                aria-pressed={pick === p.id}
                style={{ '--accent': KIND[p.kind[year]].color } as React.CSSProperties}
                onClick={() => setPick(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
          <Divider />
          <Readout label="type" value={KIND[sel.kind[year]].label} color={KIND[sel.kind[year]].color} />
          <p className="control-label" style={{ fontWeight: 400, color: C.ink, margin: 0 }}>
            {sel.note}
          </p>
          {compare && (
            <a className="link" href={href('/compare')}>
              Compare {compare.name} side by side
            </a>
          )}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <rect x={sx(0.5)} y={sy(1)} width={sx(1) - sx(0.5)} height={sy(0.5) - sy(1)} fill={C.blue} opacity={0.06} />
        <line x1={sx(0)} x2={sx(1)} y1={sy(0)} y2={sy(0)} stroke={C.faint} />
        <line x1={sx(0)} x2={sx(0)} y1={sy(0)} y2={sy(1)} stroke={C.faint} />
        <line x1={sx(0.5)} x2={sx(0.5)} y1={sy(0)} y2={sy(1)} stroke={C.faint} strokeDasharray="2 4" />
        <line x1={sx(0)} x2={sx(1)} y1={sy(0.5)} y2={sy(0.5)} stroke={C.faint} strokeDasharray="2 4" />
        <text className="viz-text" x={sx(0)} y={H - 16} fill={C.muted}>
          voluntary
        </text>
        <text className="viz-text" x={sx(1)} y={H - 16} textAnchor="end" fill={C.muted}>
          binding, with penalties
        </text>
        <text className="viz-text" x={sx(0.5)} y={H - 2} textAnchor="middle" fill={C.ink}>
          bindingness →
        </text>
        <text className="viz-text" x={12} y={sy(0.5)} textAnchor="middle" fill={C.ink} transform={`rotate(-90 12 ${sy(0.5)})`}>
          breadth →
        </text>
        <text className="viz-text" x={sx(0) + 4} y={sy(1) + 12} fill={C.muted}>
          all AI, all sectors
        </text>
        <text className="viz-text" x={sx(0) + 4} y={sy(0) - 6} fill={C.muted}>
          a few models or uses
        </text>
        {trails &&
          PLACES.map((p) => {
            const [a, b] = [p.at[other], p.at[year]]
            return (
              <line
                key={`t${p.id}`}
                x1={sx(a[0])}
                y1={sy(a[1])}
                x2={sx(b[0])}
                y2={sy(b[1])}
                stroke={C.faint}
                strokeWidth={2}
                strokeDasharray="3 3"
              />
            )
          })}
        {trails &&
          PLACES.map((p) => (
            <circle key={`g${p.id}`} cx={sx(p.at[other][0])} cy={sy(p.at[other][1])} r={4} fill="none" stroke={C.muted} strokeWidth={1.2} />
          ))}
        {PLACES.map((p) => {
          const [x, y] = p.at[year]
          const on = p.id === pick
          const color = KIND[p.kind[year]].color
          const right = x < 0.78
          return (
            <g key={p.id} style={{ cursor: 'pointer' }} onClick={() => setPick(p.id)}>
              <circle cx={sx(x)} cy={sy(y)} r={14} fill="transparent" />
              <circle cx={sx(x)} cy={sy(y)} r={on ? 8 : 6} fill={color} className="dot" style={{ transition: 'cx 0.4s, cy 0.4s' }} />
              <text
                className={on ? 'viz-label' : 'viz-word'}
                x={sx(x) + (right ? 11 : -11)}
                y={sy(y) + 4}
                textAnchor={right ? 'start' : 'end'}
                fill={on ? color : C.muted}
              >
                {p.name}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
