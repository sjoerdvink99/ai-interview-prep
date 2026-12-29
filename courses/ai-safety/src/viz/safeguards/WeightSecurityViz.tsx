import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const VECTORS = [
  { name: 'stolen or phished credentials', level: 1 },
  { name: 'known, unpatched vulnerabilities', level: 1 },
  { name: 'stray copies, backups, test clusters', level: 2 },
  { name: 'social engineering of staff', level: 2 },
  { name: 'malicious or bribed insider', level: 3 },
  { name: 'extraction through the API', level: 3 },
  { name: 'zero-day exploit chains', level: 4 },
  { name: 'supply-chain compromise', level: 4 },
  { name: 'planted or coerced insiders', level: 5 },
  { name: 'hardware, firmware, close access', level: 5 },
]

const ATTACKERS = ['amateur', 'professional', 'cybercrime group', 'state (standard op)', 'state (top priority)']
const LEVELS = ['1', '2', '3', '4', '5'] as const
type Level = (typeof LEVELS)[number]

const W = 460
const LEFT = 196
const TOP = 46
const ROW = 25
const COL = (W - LEFT) / 5
const H = TOP + VECTORS.length * ROW + 30

export function WeightSecurityViz() {
  const [sl, setSl] = useState<Level>('3')
  const [oc, setOc] = useState<Level>('4')
  const [people, setPeople] = useState(200)
  const [q, setQ] = useState(0.1)

  const s = Number(sl)
  const o = Number(oc)
  const state = (level: number) => (level <= s ? 'closed' : level <= o ? 'open' : 'out of reach')
  const open = VECTORS.filter((v) => state(v.level) === 'open')
  const insider = 1 - (1 - q / 100) ** people
  const cx = (level: number) => LEFT + (level - 0.5) * COL

  return (
    <Figure
      caption="Rows are routes to stealing model weights, placed at the attacker capability (RAND's operational capacity OC1–OC5) at which they become realistic; columns are capability levels. Choose a security level: everything at or below it is closed (aqua). Choose an attacker: open routes within its reach are rose, and one is enough. The row placement is a simplified illustration inspired by RAND's 2024 report, not its actual table. The insider panel is illustrative arithmetic, not an estimate for any lab."
      controls={
        <>
          <ControlLabel>security level SL</ControlLabel>
          <Segmented options={LEVELS} value={sl} onChange={setSl} />
          <ControlLabel>attacker capability OC</ControlLabel>
          <Segmented options={LEVELS} value={oc} onChange={setOc} />
          <Readout label="attacker" value={ATTACKERS[o - 1]} />
          <Readout label="routes open to it" value={open.length} color={open.length ? C.rose : C.aqua} />
          <Readout label="outcome" value={open.length ? 'weights at risk' : 'defended'} color={open.length ? C.rose : C.aqua} />
          <Divider />
          <ControlLabel>insiders: n people with weight access</ControlLabel>
          <Formula>{'P = 1 - (1-q)^n'}</Formula>
          <Slider label="n\ \text{(people)}" value={people} onChange={setPeople} min={5} max={2000} step={5} digits={0} color={C.amber} />
          <Slider
            label="q\ \text{(\% per person per year)}"
            value={q}
            onChange={setQ}
            min={0.01}
            max={1}
            step={0.01}
            digits={2}
            color={C.rose}
          />
          <Readout label="P(\geq 1 \text{ compromised})" value={`${fmt(insider * 100, 1)}%`} color={C.rose} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <rect x={LEFT} y={TOP - 6} width={s * COL} height={VECTORS.length * ROW + 6} rx={6} fill={C.aqua} opacity={0.12} />
        <rect
          x={LEFT}
          y={TOP - 6}
          width={o * COL}
          height={VECTORS.length * ROW + 6}
          rx={6}
          fill="none"
          stroke={C.rose}
          strokeDasharray="4 4"
        />
        {range(5).map((k) => (
          <g key={k}>
            <text className="viz-text" x={cx(k + 1)} y={14} textAnchor="middle" fill={k < s ? C.aqua : C.muted}>
              SL{k + 1}
            </text>
            <text className="viz-text" x={cx(k + 1)} y={30} textAnchor="middle" fill={k < o ? C.rose : C.muted}>
              OC{k + 1}
            </text>
          </g>
        ))}
        {VECTORS.map((v, i) => {
          const y = TOP + i * ROW + ROW / 2
          const st = state(v.level)
          const color = st === 'closed' ? C.aqua : st === 'open' ? C.rose : C.faint
          return (
            <g key={v.name}>
              <text className="viz-text" x={LEFT - 8} y={y + 4} textAnchor="end" fill={st === 'open' ? C.rose : C.ink}>
                {v.name}
              </text>
              <line x1={cx(v.level)} x2={W - 4} y1={y} y2={y} stroke={color} strokeWidth={2} opacity={0.35} />
              <circle cx={cx(v.level)} cy={y} r={7} fill={color} />
              <text className="viz-text" x={W - 4} y={y - 4} textAnchor="end" fill={color}>
                {st}
              </text>
            </g>
          )
        })}
        <text className="viz-text" x={LEFT} y={H - 8} fill={C.muted}>
          ← less capable attackers · more capable attackers →
        </text>
      </svg>
    </Figure>
  )
}
