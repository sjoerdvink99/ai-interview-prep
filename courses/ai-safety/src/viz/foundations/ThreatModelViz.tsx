import { useState } from 'react'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const INTERVENTIONS = [
  { key: 'access', label: 'access controls and KYC', stage: 1, factor: 0.3 },
  { key: 'training', label: 'safety training (refusals)', stage: 3, factor: 0.5 },
  { key: 'classifiers', label: 'input/output classifiers', stage: 3, factor: 0.2 },
  { key: 'world', label: 'defences in the world', stage: 4, factor: 0.3 },
] as const

type Key = (typeof INTERVENTIONS)[number]['key']

const W = 460
const H = 300
const LEFT = 10
const ROW = 48
const TOP = 26
const BAR_X = 170
const BAR_W = 235
const LOG_MIN = -4

export function ThreatModelViz() {
  const [logActors, setLogActors] = useState(4)
  const [attempt, setAttempt] = useState(0.1)
  const [uplift, setUplift] = useState(0.2)
  const [bypass, setBypass] = useState(0.3)
  const [success, setSuccess] = useState(0.05)
  const [on, setOn] = useState<Record<Key, boolean>>({ access: false, training: false, classifiers: false, world: false })

  const mult = (stage: number) => INTERVENTIONS.filter((i) => i.stage === stage && on[i.key]).reduce((a, i) => a * i.factor, 1)
  const actors = 10 ** logActors
  const stages = [
    { name: 'actors with intent', p: 1, m: 1, color: C.muted },
    { name: 'attempt with model', p: attempt, m: mult(1), color: C.rose },
    { name: 'model gives uplift', p: uplift, m: mult(2), color: C.blue },
    { name: 'safeguards fail', p: bypass, m: mult(3), color: C.aqua },
    { name: 'succeed in world', p: success, m: mult(4), color: C.rose },
  ]
  const counts = stages.reduce<number[]>((acc, s, i) => [...acc, (i === 0 ? actors : acc[i - 1]) * s.p * s.m], [])
  const harm = counts[counts.length - 1]
  const baseline = actors * attempt * uplift * bypass * success
  const LOG_MAX = Math.max(1, Math.ceil(logActors))
  const x = (v: number) => BAR_X + ((Math.log10(Math.max(v, 10 ** LOG_MIN)) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * BAR_W
  const fmtN = (v: number) =>
    v >= 100 ? Math.round(v).toLocaleString() : v >= 1 ? v.toFixed(1) : v >= 0.001 ? v.toFixed(3) : v.toExponential(1)

  return (
    <Figure
      caption="A threat model as a chain. Each row is a step a harmful outcome must pass; the bar is the expected number of actors still on the path after it (log scale). The product at the end is the expected number of successful harmful events. Every factor is illustrative. Tick an intervention to see which link it shrinks: they act on different steps, and they multiply."
      controls={
        <>
          <Formula>
            {'E[\\text{harm}] = N \\cdot p_{\\text{try}} \\cdot p_{\\text{uplift}} \\cdot p_{\\text{bypass}} \\cdot p_{\\text{succeed}}'}
          </Formula>
          <Slider label="\log_{10} N\ \text{(actors)}" value={logActors} onChange={setLogActors} min={1} max={6} step={0.1} digits={1} />
          <Slider label="p_{\text{try}}" value={attempt} onChange={setAttempt} min={0.01} max={1} step={0.01} digits={2} color={C.rose} />
          <Slider label="p_{\text{uplift}}" value={uplift} onChange={setUplift} min={0.01} max={1} step={0.01} digits={2} color={C.blue} />
          <Slider label="p_{\text{bypass}}" value={bypass} onChange={setBypass} min={0.01} max={1} step={0.01} digits={2} color={C.aqua} />
          <Slider
            label="p_{\text{succeed}}"
            value={success}
            onChange={setSuccess}
            min={0.01}
            max={1}
            step={0.01}
            digits={2}
            color={C.rose}
          />
          {INTERVENTIONS.map((i) => (
            <Toggle key={i.key} label={`${i.label} (×${i.factor})`} checked={on[i.key]} onChange={(v) => setOn({ ...on, [i.key]: v })} />
          ))}
          <Divider />
          <Readout label="E[\text{harm}]\ \text{without}" value={fmtN(baseline)} />
          <Readout label="E[\text{harm}]\ \text{with}" value={fmtN(harm)} color={C.rose} />
          <Readout label="reduction" value={`${(baseline / Math.max(harm, 1e-12)).toFixed(1)}×`} color={C.aqua} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {Array.from({ length: LOG_MAX - LOG_MIN + 1 }, (_, k) => LOG_MIN + k).map((p) => (
          <g key={p}>
            <line x1={x(10 ** p)} x2={x(10 ** p)} y1={TOP - 6} y2={H - 24} stroke={C.faint} strokeDasharray="2 4" />
            <text className="viz-text" x={x(10 ** p)} y={H - 8} textAnchor="middle" fill={C.muted}>
              {p >= 0 ? ['1', '10', '100', '1k', '10k', '100k', '1M'][p] : `1e${p}`}
            </text>
          </g>
        ))}
        {stages.map((s, i) => {
          const y = TOP + i * ROW
          const shrunk = s.m < 1
          return (
            <g key={s.name}>
              <text className="viz-text" x={LEFT} y={y + 16}>
                {s.name}
              </text>
              <text className="viz-text" x={LEFT} y={y + 32} fill={shrunk ? C.aqua : C.muted}>
                {i === 0 ? `N = ${fmtN(actors)}` : `× ${s.p.toFixed(2)}${shrunk ? ` × ${s.m.toFixed(2)}` : ''}`}
              </text>
              <rect x={BAR_X} y={y + 6} width={Math.max(2, x(counts[i]) - BAR_X)} height={24} rx={4} fill={s.color} opacity={0.8} />
              {shrunk && (
                <rect
                  x={BAR_X}
                  y={y + 4}
                  width={Math.max(2, x(counts[i]) - BAR_X)}
                  height={28}
                  rx={5}
                  fill="none"
                  stroke={C.aqua}
                  strokeWidth={2}
                />
              )}
              <text className="viz-text" x={x(counts[i]) + 6} y={y + 23}>
                {fmtN(counts[i])}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
