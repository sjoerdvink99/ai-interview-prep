import { useState } from 'react'
import { Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Rack } from './Rack'

const SYSTEMS = {
  power: {
    color: C.amber,
    does: 'Brings electricity in from the grid. Batteries and engines wait in case the grid fails.',
    stops: 'Every computer goes dark at once.',
  },
  cooling: {
    color: C.blue,
    does: 'Carries the heat of the computers to the air outside.',
    stops: 'The rooms heat up within minutes, and the computers must be switched off.',
  },
  network: {
    color: C.aqua,
    does: 'Connects the computers to each other and to the world.',
    stops: 'The computers keep running, but nobody can reach them.',
  },
  safety: {
    color: C.rose,
    does: 'Keeps out thieves, visitors, smoke and fire.',
    stops: 'One person or one small fire can damage everything else.',
  },
} as const

type System = keyof typeof SYSTEMS

export function BuildingViz() {
  const [system, setSystem] = useState<System>('power')
  const { does, stops, color } = SYSTEMS[system]
  const tint = (name: System) => (name === system ? SYSTEMS[name].color : C.faint)
  const weight = (name: System) => (name === system ? 3 : 1.5)

  return (
    <Figure
      caption="A data center with the front wall taken off. Pick a system to see its parts. The violet racks in the middle are the computers they all serve."
      controls={
        <>
          <Segmented options={Object.keys(SYSTEMS) as System[]} value={system} onChange={setSystem} />
          <span>
            <strong>What it does.</strong> {does}
          </span>
          <span>
            <strong>If it stops.</strong> {stops}
          </span>
        </>
      }
    >
      <svg viewBox="0 0 360 235" role="img" aria-label={`Cutaway of a data center with the ${system} system highlighted. ${does}`}>
        <line x1={0} x2={360} y1={200} y2={200} stroke={C.muted} />
        <path d="M70 200V78H322V200M124 78V200M274 78V200" fill="none" stroke={C.ink} strokeWidth={2} />

        <g stroke={tint('power')} strokeWidth={weight('power')} fill="none">
          <path d="M20 200V92M8 104H32M0 98L20 104M20 104L44 164H52M52 176H80" />
          <rect x={40} y={164} width={18} height={36} rx={2} fill="var(--surface-2)" />
          <rect x={80} y={150} width={34} height={20} rx={2} fill="var(--surface-2)" />
          <rect x={80} y={174} width={34} height={20} rx={2} fill="var(--surface-2)" />
          <path d="M97 150V92H262V104" />
        </g>
        <path d="M100 153L94 161H100L95 168" fill="none" stroke={tint('power')} strokeWidth={2} />

        <g stroke={tint('cooling')} strokeWidth={weight('cooling')} fill="none">
          {[140, 180, 220].map((x) => (
            <g key={x}>
              <rect x={x} y={50} width={34} height={26} rx={3} fill="var(--surface-2)" />
              <path d={`M${x + 6} 56L${x + 28} 70M${x + 28} 56L${x + 6} 70`} />
            </g>
          ))}
          <path d="M157 76V190H262" />
        </g>
        {system === 'cooling' && (
          <path
            d="M157 42Q151 35 157 28T157 14M197 42Q191 35 197 28T197 14M237 42Q231 35 237 28T237 14"
            fill="none"
            stroke={C.rose}
            strokeWidth={2.5}
          />
        )}

        {[166, 190, 214, 238].map((x) => (
          <Rack key={x} x={x} y={110} width={20} height={72} />
        ))}

        <g stroke={tint('network')} strokeWidth={weight('network')} fill="none">
          <rect x={284} y={130} width={28} height={12} rx={2} fill="var(--surface-2)" />
          <rect x={284} y={148} width={28} height={12} rx={2} fill="var(--surface-2)" />
          <path d="M284 136H264V100H176V110M298 160V212H360" />
        </g>

        <g stroke={tint('safety')} strokeWidth={weight('safety')} fill="none">
          <path d="M344 200V160M356 200V160M338 168H360M338 184H360" />
          <path d="M322 90L338 96L334 104L322 100" fill="var(--surface-2)" />
          <circle cx={148} cy={88} r={5} />
          <circle cx={98} cy={88} r={5} />
        </g>

        <text className="viz-text" x={8} y={228}>
          {
            {
              power: 'power line, transformer and batteries',
              cooling: 'pipes inside, fans on the roof',
              network: 'network machines and the fiber outside',
              safety: 'fence, camera and smoke detectors',
            }[system]
          }
        </text>
        <rect x={0} y={218} width={4} height={13} fill={color} />
      </svg>
    </Figure>
  )
}
