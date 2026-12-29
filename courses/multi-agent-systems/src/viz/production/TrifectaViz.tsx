import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Leg = 'untrusted' | 'data' | 'exfil'

const LEGS: { value: Leg; label: string; short: string; x: number; y: number }[] = [
  { value: 'untrusted', label: 'Reads untrusted content', short: 'untrusted input', x: 92, y: 88 },
  { value: 'data', label: 'Accesses private data', short: 'private data', x: 158, y: 88 },
  { value: 'exfil', label: 'Can send data out', short: 'outbound channel', x: 125, y: 146 },
]

const STEPS: { text: string; needs?: Leg }[] = [
  { text: 'Attacker hides instructions in a web page' },
  { text: 'Agent reads the page', needs: 'untrusted' },
  { text: 'Agent follows them, reads secrets', needs: 'data' },
  { text: 'Agent sends secrets to the attacker', needs: 'exfil' },
]

const R = 58

export function TrifectaViz() {
  const [legs, setLegs] = useState<Record<Leg, boolean>>({ untrusted: true, data: true, exfil: true })
  const [quarantine, setQuarantine] = useState(false)
  const [scoped, setScoped] = useState(false)
  const [sandbox, setSandbox] = useState(false)
  const [approval, setApproval] = useState(false)

  const active: Record<Leg, boolean> = {
    untrusted: legs.untrusted && !quarantine,
    data: legs.data && !scoped,
    exfil: legs.exfil && !sandbox,
  }
  const blockedAt = STEPS.findIndex((s) => s.needs && !active[s.needs])
  const reached = blockedAt < 0 ? STEPS.length : blockedAt
  const gated = blockedAt < 0 && approval
  const outcome = blockedAt >= 0 ? `fails at step ${blockedAt + 1}` : gated ? 'depends on the reviewer' : 'data exfiltrated'
  const danger = active.untrusted && active.data && active.exfil

  return (
    <Figure
      caption="Left: the three capabilities. When an agent has all three at once (rose center), anyone who can put text in front of it can steal what it can read. Right: an indirect prompt injection, step by step. Each step needs one capability; remove any leg, by design or by a mitigation, and the chain breaks there. Human approval does not remove a leg: it puts a person in the path, who must notice the attack."
      controls={
        <>
          <ControlLabel>Capabilities</ControlLabel>
          {LEGS.map((l) => (
            <Toggle key={l.value} label={l.label} checked={legs[l.value]} onChange={(v) => setLegs({ ...legs, [l.value]: v })} />
          ))}
          <Divider />
          <ControlLabel>Mitigations</ControlLabel>
          <Toggle label="Quarantine untrusted text (no tools)" checked={quarantine} onChange={setQuarantine} />
          <Toggle label="Least-privilege credentials" checked={scoped} onChange={setScoped} />
          <Toggle label="Sandbox without network egress" checked={sandbox} onChange={setSandbox} />
          <Toggle label="Human approval for outbound actions" checked={approval} onChange={setApproval} />
          <Divider />
          <Readout label="\text{outcome}" value={outcome} color={blockedAt >= 0 ? C.aqua : gated ? C.amber : C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 460 240">
        {LEGS.map((l) => (
          <g key={l.value}>
            <circle
              cx={l.x}
              cy={l.y}
              r={R}
              fill={active[l.value] ? C.rose : C.faint}
              fillOpacity={active[l.value] ? 0.14 : 0.12}
              stroke={active[l.value] ? C.rose : C.faint}
              strokeWidth={1.5}
              strokeDasharray={active[l.value] ? undefined : '4 3'}
            />
            <text
              className="viz-text"
              x={l.x + (l.x - 125) * 0.9}
              y={l.y + (l.y - 107) * 1.15 + (l.value === 'exfil' ? 14 : -2)}
              textAnchor="middle"
            >
              {l.short}
            </text>
          </g>
        ))}
        <circle cx={125} cy={107} r={12} fill={danger ? C.rose : 'none'} stroke={danger ? C.rose : C.faint} />
        {STEPS.map((s, i) => {
          const y = 34 + i * 54
          const done = i < reached
          const color = !done ? C.faint : i === 3 && gated ? C.amber : s.needs ? C.rose : C.ink
          return (
            <g key={i}>
              {i > 0 && (
                <line
                  x1={262}
                  x2={262}
                  y1={y - 42}
                  y2={y - 12}
                  stroke={done ? color : C.faint}
                  strokeWidth={2}
                  strokeDasharray={done ? undefined : '3 3'}
                />
              )}
              <circle cx={262} cy={y} r={10} fill={done ? color : 'none'} fillOpacity={0.85} stroke={color} strokeWidth={1.5} />
              <text x={262} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={600} fill={done ? 'var(--surface)' : 'var(--muted)'}>
                {i + 1}
              </text>
              <foreignObject x={280} y={y - 18} width={180} height={40}>
                <div style={{ fontSize: 12, lineHeight: 1.3, color: done ? 'var(--ink)' : 'var(--muted)' }}>{s.text}</div>
              </foreignObject>
              {i === blockedAt && (
                <path d={`M${254},${y - 8} l16,16 m0,-16 l-16,16`} stroke={C.aqua} strokeWidth={2.5} strokeLinecap="round" />
              )}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
