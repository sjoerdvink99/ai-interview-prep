import { useState } from 'react'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Rack } from './Rack'

const KINDS = {
  'own building': {
    building: 'you',
    computers: 'you',
    home: 'your own house',
    text: 'You decide everything and you repair everything.',
    mine: () => true,
  },
  colocation: {
    building: 'a landlord',
    computers: 'you',
    home: 'a rented apartment',
    text: 'You bring your own computers. The landlord brings power, cooling and guards.',
    mine: (rack: number) => rack === 2 || rack === 3,
  },
  cloud: {
    building: 'the provider',
    computers: 'the provider',
    home: 'a hotel room',
    text: 'You rent computers by the hour and never see them. You can leave tomorrow.',
    mine: (rack: number, slot: number) => rack === 3 && slot === 2,
  },
} as const

type Kind = keyof typeof KINDS

export function OwnershipViz() {
  const [kind, setKind] = useState<Kind>('own building')
  const k = KINDS[kind]
  const ownBuilding = k.building === 'you'

  return (
    <Figure
      caption="The same building in three arrangements. Violet is what you use. In the cloud you use it, but the provider owns it."
      controls={
        <>
          <Segmented options={Object.keys(KINDS) as Kind[]} value={kind} onChange={setKind} />
          <Readout label="owns the building" value={k.building} />
          <Readout label="owns the computers" value={k.computers} />
          <Divider />
          <span>
            <strong>Like living in {k.home}.</strong> {k.text}
          </span>
        </>
      }
    >
      <svg viewBox="0 0 360 215" role="img" aria-label={`${kind}. The building belongs to ${k.building}, the computers to ${k.computers}.`}>
        <line x1={0} x2={360} y1={180} y2={180} stroke={C.muted} />
        <path d="M20 180V60L180 22L340 60V180Z" fill="var(--surface-2)" stroke={ownBuilding ? C.violet : C.muted} strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((rack) => (
          <Rack key={rack} x={42 + rack * 47} y={84} width={38} height={88} color={(slot) => (k.mine(rack, slot) ? C.violet : C.faint)} />
        ))}
        {kind === 'colocation' && (
          <rect x={130} y={77} width={98} height={101} rx={4} fill="none" stroke={C.violet} strokeWidth={2} strokeDasharray="6 4" />
        )}
        <rect x={76} y={194} width={12} height={12} rx={2} fill={C.violet} opacity={0.6} />
        <text className="viz-text" x={94} y={204}>
          used by you
        </text>
        <rect x={194} y={194} width={12} height={12} rx={2} fill={C.faint} />
        <text className="viz-text" x={212} y={204}>
          used by others
        </text>
      </svg>
    </Figure>
  )
}
