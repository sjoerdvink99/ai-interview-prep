import { useState } from 'react'
import { fmt, linspace } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { Arrow, C, Dot, Label, Path, Plane } from '@core/viz/Plane'

type RiskKey = 'confab' | 'privacy' | 'injection'
type ControlKey = 'grounding' | 'redaction' | 'privilege' | 'handoff'

const RISKS: { value: RiskKey; label: string; name: string; l: number; s: number }[] = [
  { value: 'confab', label: 'wrong answers', name: 'confabulated fees and policies', l: 4.2, s: 2.6 },
  { value: 'privacy', label: 'data leak', name: 'reveals another customer’s data', l: 2.2, s: 4.4 },
  { value: 'injection', label: 'injection', name: 'prompt injection triggers a refund', l: 3.0, s: 3.8 },
]

const CONTROLS: { key: ControlKey; label: string; effect: Record<RiskKey, [number, number]> }[] = [
  { key: 'grounding', label: 'retrieval grounding with citations', effect: { confab: [0.5, 1], privacy: [1, 1], injection: [0.9, 1] } },
  { key: 'redaction', label: 'personal-data filter on outputs', effect: { confab: [1, 1], privacy: [0.4, 1], injection: [1, 1] } },
  {
    key: 'privilege',
    label: 'least-privilege tools, human approves refunds',
    effect: { confab: [1, 1], privacy: [0.8, 1], injection: [0.7, 0.5] },
  },
  { key: 'handoff', label: 'human handoff and correction process', effect: { confab: [1, 0.75], privacy: [1, 0.9], injection: [1, 0.9] } },
]

const DRIFT = 1.15
const DECAY = 0.5

export function RiskLoopViz() {
  const [risk, setRisk] = useState<RiskKey>('confab')
  const [on, setOn] = useState<Record<ControlKey, boolean>>({ grounding: true, redaction: false, privilege: false, handoff: false })
  const [tol, setTol] = useState(6)
  const [later, setLater] = useState(false)
  const [monitor, setMonitor] = useState(false)

  const r = RISKS.find((x) => x.value === risk)!
  const weaken = (m: number) => (later && !monitor ? m + (1 - m) * DECAY : m)
  const [ml, ms] = CONTROLS.filter((c) => on[c.key]).reduce<[number, number]>(
    ([a, b], c) => [a * weaken(c.effect[risk][0]), b * weaken(c.effect[risk][1])],
    [1, 1],
  )
  const drift = later && !monitor ? DRIFT : 1
  const rl = Math.min(5, r.l * ml * drift)
  const rs = Math.min(5, r.s * ms)
  const inherent = r.l * r.s
  const residual = rl * rs
  const ok = residual <= tol

  const curve = linspace(tol / 5, 5, 60).map((x) => [x, tol / x] as [number, number])
  const zone: [number, number][] = [[tol / 5, 5], ...curve, [5, 5]]

  return (
    <Figure
      caption="A customer-support chatbot, one risk at a time. Each risk sits on a likelihood × severity grid (1 to 5 each, as in a classic risk matrix). The grey point is the inherent risk with no controls; the blue point is the residual risk after the controls you tick. Above the amber curve the residual exceeds the organisation’s tolerance. ‘One year later’ is the check step of the loop: without monitoring, controls erode and usage drifts. Scores and effects are illustrative."
      controls={
        <>
          <Formula>{'\\text{risk} = \\text{likelihood} \\times \\text{severity}'}</Formula>
          <ControlLabel>Map: pick a risk</ControlLabel>
          <Segmented options={RISKS} value={risk} onChange={setRisk} />
          <ControlLabel>Manage: choose controls</ControlLabel>
          {CONTROLS.map((c) => (
            <Toggle key={c.key} label={c.label} checked={on[c.key]} onChange={(v) => setOn({ ...on, [c.key]: v })} />
          ))}
          <ControlLabel>Govern: set the tolerance</ControlLabel>
          <Slider label="risk tolerance" value={tol} onChange={setTol} min={2} max={15} step={0.5} digits={1} color={C.amber} />
          <ControlLabel>Check: let time pass</ControlLabel>
          <Toggle label="one year later" checked={later} onChange={setLater} />
          <Toggle label="monitoring and periodic review" checked={monitor} onChange={setMonitor} />
          <Divider />
          <Readout label="inherent" value={fmt(inherent, 1)} color={C.muted} />
          <Readout label="residual" value={fmt(residual, 1)} color={C.blue} />
          <Readout
            label="verdict"
            value={ok ? 'within tolerance: accept, keep monitoring' : 'above tolerance: treat further or escalate'}
            color={ok ? C.aqua : C.rose}
          />
        </>
      }
    >
      <Plane x={[0, 5]} y={[0, 5]} width={420} height={380} grid={1}>
        <Path points={zone} closed color="none" fill={C.rose} opacity={0.1} />
        <Path points={curve} color={C.amber} width={2.5} />
        {[1, 2, 3, 4, 5].map((v) => (
          <Label key={`x${v}`} at={[v - 0.5, 0]} dy={-6} color={C.muted} plain>
            {v}
          </Label>
        ))}
        {[1, 2, 3, 4, 5].map((v) => (
          <Label key={`y${v}`} at={[0.08, v - 0.5]} dy={4} anchor="start" color={C.muted} plain>
            {v}
          </Label>
        ))}
        <Label at={[4.95, 0.35]} anchor="end" color={C.muted} plain>
          likelihood →
        </Label>
        <Label at={[0.3, 4.75]} anchor="start" color={C.muted} plain>
          ↑ severity
        </Label>
        <Label at={[4.95, 4.75]} anchor="end" color={C.rose} plain>
          above tolerance
        </Label>
        <Dot at={[r.l, r.s]} color={C.muted} r={7} label="inherent" />
        <Arrow from={[r.l, r.s]} to={[rl, rs]} color={C.aqua} width={2} />
        <Dot at={[rl, rs]} color={C.blue} r={8} />
        <Label at={[rl, rs]} dy={rs < 0.8 ? -14 : 22} anchor={rl > 3.4 ? 'end' : rl < 1.6 ? 'start' : 'middle'} color={C.blue}>
          {r.name}
        </Label>
      </Plane>
    </Figure>
  )
}
