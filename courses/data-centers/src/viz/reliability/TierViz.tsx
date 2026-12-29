import { useState } from 'react'
import { PARTS, tierOutcome, type Outcome, type SitePart, type Tier, type Trouble } from '../../lib/redundancy'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Chips, Cross, Label, Rack } from './parts'

const TIERS = ['I', 'II', 'III', 'IV'] as const
const TROUBLES = ['planned work', 'sudden failure'] as const
const COLORS: Record<Outcome, string> = { on: C.aqua, 'at risk': C.amber, off: C.rose }
const VERDICTS: Record<Outcome, string> = { on: 'stay on', 'at risk': 'may go off', off: 'go off' }
const BOX: Record<Exclude<SitePart, 'path A' | 'path B'>, { x: number; y: number; label: string; color: string }> = {
  grid: { x: 130, y: 6, label: 'power grid', color: C.amber },
  generator: { x: 14, y: 50, label: 'generator', color: C.amber },
  'spare generator': { x: 246, y: 50, label: 'spare gen', color: C.amber },
  UPS: { x: 74, y: 100, label: 'UPS', color: C.amber },
  'spare UPS': { x: 186, y: 100, label: 'spare UPS', color: C.amber },
  cooling: { x: 6, y: 184, label: 'cooling', color: C.blue },
  'spare cooling': { x: 254, y: 184, label: 'spare', color: C.blue },
}
const SIZE = { width: 100, height: 28 }

export function TierViz() {
  const [tier, setTier] = useState<Tier>('II')
  const [trouble, setTrouble] = useState<Trouble>('planned work')
  const [picked, setPicked] = useState<SitePart | null>(null)
  const parts = PARTS[tier]
  const hit = picked !== null && parts.includes(picked) ? picked : null
  const outcome = tierOutcome(tier, hit, trouble)
  const has = (part: SitePart) => parts.includes(part)
  const split = tier === 'IV'

  return (
    <Figure
      caption="A simplified building for each Tier, with one thing out of service at a time. A UPS is a battery system that carries the load until the generators start. Real sites have many more of each part."
      controls={
        <>
          <ControlLabel>Tier</ControlLabel>
          <Segmented options={TIERS} value={tier} onChange={setTier} />
          <Segmented options={TROUBLES} value={trouble} onChange={setTrouble} />
          <ControlLabel>Take one part out</ControlLabel>
          <Chips options={parts} isOn={(part) => part === hit} onToggle={(part) => setPicked(part === hit ? null : part)} />
          <Divider />
          <Readout label="servers" value={VERDICTS[outcome]} color={COLORS[outcome]} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 262"
        role="img"
        aria-label={`Tier ${tier}, ${hit ?? 'nothing'} out of service. The servers ${VERDICTS[outcome]}`}
      >
        {split && <line x1={180} x2={180} y1={42} y2={170} stroke={C.ink} strokeWidth={4} />}
        <path d="M150 34V84H124V100" fill="none" stroke={C.faint} strokeWidth={2.5} />
        <path d="M64 78V84H124" fill="none" stroke={C.faint} strokeWidth={2.5} />
        {has('spare UPS') && <path d="M210 34V84H236V100M296 78V84H236" fill="none" stroke={C.faint} strokeWidth={2.5} />}
        <path
          d={has('spare UPS') && !has('path B') ? 'M124 128V146M236 128V140H124' : 'M124 128V146'}
          fill="none"
          stroke={C.faint}
          strokeWidth={2.5}
        />
        <path d="M124 140V182" fill="none" stroke={hit === 'path A' ? C.rose : C.amber} strokeWidth={5} />
        <Label x={110} y={166} anchor="end">
          path A
        </Label>
        {hit === 'path A' && <Cross x={124} y={161} size={6} />}
        {has('path B') && (
          <>
            <path d="M236 128V182" fill="none" stroke={hit === 'path B' ? C.rose : C.amber} strokeWidth={5} />
            <Label x={250} y={166} anchor="start">
              path B
            </Label>
            {hit === 'path B' && <Cross x={236} y={161} size={6} />}
          </>
        )}
        {(Object.keys(BOX) as (keyof typeof BOX)[]).filter(has).map((part) => {
          const { x, y, label, color } = BOX[part]
          const out = part === hit
          return (
            <g key={part}>
              <rect x={x} y={y} {...SIZE} rx={5} fill="var(--surface-2)" stroke={out ? C.rose : color} strokeWidth={2} />
              {out ? (
                <Cross x={x + 50} y={y + 14} size={6} />
              ) : (
                <Label x={x + 50} y={y + 18}>
                  {label}
                </Label>
              )}
            </g>
          )
        })}
        {[0, 1, 2, 3, 4].map((i) => (
          <Rack key={i} x={114 + i * 27} y={184} width={24} height={52} on={outcome !== 'off'} />
        ))}
        <Label x={180} y={254} color={COLORS[outcome]}>
          servers {VERDICTS[outcome]}
        </Label>
      </svg>
    </Figure>
  )
}
