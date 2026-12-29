import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const BELIEFS = [
  { key: 'soon', label: 'very capable AI arrives soon', low: 'decades away', high: 'within a few years', color: C.violet },
  { key: 'hard', label: 'alignment is hard', low: 'mostly solved by current methods', high: 'unsolved and getting harder', color: C.rose },
  { key: 'misuse', label: 'misuse outpaces defence', low: 'defenders keep up', high: 'attackers gain most', color: C.rose },
  { key: 'open', label: 'openness is valuable', low: 'little extra value', high: 'research, competition, autonomy', color: C.aqua },
  { key: 'state', label: 'governments regulate well', low: 'slow, captured or uninformed', high: 'capable and adaptive', color: C.blue },
] as const

type Key = (typeof BELIEFS)[number]['key']
type Beliefs = Record<Key, number>

const POLICIES: { name: string; w: Beliefs }[] = [
  { name: 'binding pre-deployment testing', w: { soon: 1, hard: 1, misuse: 1, open: -0.3, state: 1 } },
  { name: 'compute-threshold oversight', w: { soon: 0.7, hard: 0.5, misuse: 0.5, open: -0.5, state: 1 } },
  { name: 'publish frontier weights openly', w: { soon: -0.5, hard: -0.5, misuse: -1.5, open: 1.5, state: 0 } },
  { name: 'international pause or slowdown', w: { soon: 1, hard: 1.5, misuse: 0.5, open: -0.5, state: 0.7 } },
  { name: 'regulate uses and present harms', w: { soon: -1, hard: -1, misuse: -0.3, open: 0.5, state: 1 } },
  { name: 'voluntary commitments and standards', w: { soon: -0.5, hard: -1, misuse: -0.5, open: 0.3, state: -1.5 } },
  { name: 'race for a national lead', w: { soon: 1, hard: -1, misuse: 0.5, open: -0.5, state: 0 } },
]

const PRESETS: Record<string, Beliefs> = {
  middle: { soon: 0.5, hard: 0.5, misuse: 0.5, open: 0.5, state: 0.5 },
  'soon & hard': { soon: 0.9, hard: 0.85, misuse: 0.7, open: 0.3, state: 0.6 },
  'soon & easy': { soon: 0.9, hard: 0.15, misuse: 0.6, open: 0.3, state: 0.4 },
  'far & open': { soon: 0.2, hard: 0.3, misuse: 0.3, open: 0.85, state: 0.6 },
  'far & sceptical of law': { soon: 0.2, hard: 0.3, misuse: 0.3, open: 0.7, state: 0.15 },
}

const W = 460
const ROW = 40
const TOP = 30
const MID = 345
const HALF = 105
const H = TOP + POLICIES.length * ROW + 30

const score = (b: Beliefs, w: Beliefs) => {
  const keys = BELIEFS.map((x) => x.key)
  const norm = keys.reduce((a, k) => a + Math.abs(w[k]), 0)
  return keys.reduce((a, k) => a + w[k] * (2 * b[k] - 1), 0) / norm
}

const lean = (s: number) =>
  s > 0.4 ? 'strongly favoured' : s > 0.15 ? 'favoured' : s < -0.4 ? 'strongly disfavoured' : s < -0.15 ? 'disfavoured' : 'neutral'

export function CruxesViz() {
  const [beliefs, setBeliefs] = useState<Beliefs>(PRESETS.middle)
  const [preset, setPreset] = useState('middle')
  const [focus, setFocus] = useState(0)

  const scores = POLICIES.map((p) => score(beliefs, p.w))
  const p = POLICIES[focus]
  const contributions = BELIEFS.map((b) => ({ ...b, v: p.w[b.key] * (2 * beliefs[b.key] - 1) })).sort(
    (a, b) => Math.abs(b.v) - Math.abs(a.v),
  )
  const top = contributions[0]

  return (
    <Figure
      caption="Set how strongly you hold five contested beliefs; each bar shows how much those beliefs, taken together, push towards (right) or against (left) a policy. Click a policy to see which belief drives it. The weights linking beliefs to policies are the course author's simplification of arguments made in the debate, not a model anyone has validated: real positions also depend on values, costs and geopolitics that are not on these sliders. The point is to see which disagreements are doing the work."
      controls={
        <>
          <ControlLabel>Belief profiles</ControlLabel>
          <Segmented
            options={Object.keys(PRESETS)}
            value={preset}
            onChange={(k) => {
              setPreset(k)
              setBeliefs(PRESETS[k])
            }}
          />
          {BELIEFS.map((b) => (
            <div key={b.key}>
              <Slider
                label={`\\text{${b.label}}`}
                value={beliefs[b.key]}
                onChange={(v) => {
                  setPreset('')
                  setBeliefs({ ...beliefs, [b.key]: v })
                }}
                min={0}
                max={1}
                step={0.05}
                digits={2}
                color={b.color}
              />
              <p className="control-label" style={{ fontWeight: 400, color: C.muted, marginTop: -8 }}>
                0: {b.low} · 1: {b.high}
              </p>
            </div>
          ))}
          <Divider />
          <Readout label="selected policy" value={p.name} />
          <Readout label="your beliefs" value={lean(scores[focus])} color={scores[focus] >= 0 ? C.aqua : C.rose} />
          <Readout
            label="biggest driver"
            value={Math.abs(top.v) < 0.05 ? 'none: beliefs near the middle' : `${top.label} (${top.v > 0 ? 'for' : 'against'})`}
            color={top.color}
          />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <text className="viz-text" x={MID - HALF} y={14} fill={C.rose}>
          ← disfavoured
        </text>
        <text className="viz-text" x={MID + HALF} y={14} textAnchor="end" fill={C.aqua}>
          favoured →
        </text>
        <line x1={MID} x2={MID} y1={TOP - 8} y2={H - 26} stroke={C.faint} />
        {[-1, -0.5, 0.5, 1].map((t) => (
          <line key={t} x1={MID + t * HALF} x2={MID + t * HALF} y1={TOP - 8} y2={H - 26} stroke={C.faint} strokeDasharray="2 4" />
        ))}
        {POLICIES.map((pol, i) => {
          const y = TOP + i * ROW
          const s = scores[i]
          const selected = i === focus
          return (
            <g key={pol.name} onClick={() => setFocus(i)} style={{ cursor: 'pointer' }} opacity={selected ? 1 : 0.75}>
              <rect x={0} y={y} width={W} height={ROW - 4} rx={6} fill={selected ? C.faint : 'transparent'} opacity={selected ? 0.35 : 1} />
              <text className="viz-text" x={8} y={y + ROW / 2 + 2} fontWeight={selected ? 700 : 400}>
                {pol.name}
              </text>
              <rect
                x={s >= 0 ? MID : MID + s * HALF}
                y={y + 9}
                width={Math.max(2, Math.abs(s) * HALF)}
                height={ROW - 22}
                rx={4}
                fill={s >= 0 ? C.aqua : C.rose}
                opacity={0.85}
              />
            </g>
          )
        })}
        <text className="viz-text" x={MID} y={H - 8} textAnchor="middle" fill={C.muted}>
          click a policy to see what drives it
        </text>
      </svg>
    </Figure>
  )
}
