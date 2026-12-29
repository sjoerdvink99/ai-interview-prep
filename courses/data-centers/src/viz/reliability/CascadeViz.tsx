import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Cross, Flame, Label, Rack } from './parts'

const STEPS = [
  {
    clock: 'before',
    title: 'A normal day',
    text: 'The Paris region has three buildings. A shared database needs two of its three copies. By mistake, two copies sit in building 1. Nobody has noticed.',
  },
  {
    clock: '0:00',
    title: 'A pipe leaks',
    text: 'A cooling pipe leaks in a part of the building that Google does not run. Water drips down into the floors below.',
  },
  {
    clock: '1:51',
    title: 'Engineers switch off the wet servers',
    text: 'Google decides to power down the group of servers near the water. At 2:28, smoke is detected in the building.',
  },
  {
    clock: '3:22',
    title: 'The battery room is flooded and on fire',
    text: 'Water has reached the room with the UPS batteries. Later, at 5:59, the system that sprays water on fires runs out of water.',
  },
  {
    clock: '6:18',
    title: 'The whole building goes dark',
    text: 'The fire service orders all power off so that it can work safely. Two of the three database copies disappear at the same moment.',
  },
  {
    clock: '6:18',
    title: 'Two healthy buildings fail too',
    text: 'One copy is left and the database needs two. Services in the whole region stop, and some pages of the Google Cloud website fail worldwide.',
  },
  {
    clock: '26:14',
    title: 'The region is back',
    text: 'The fire was reported out at 11:25 and the database had its majority back at 20:01. Most services now run again. The wet and smoky servers are taken out of use, but no customer data is lost.',
  },
] as const

function Copy({ x, y, alive }: { x: number; y: number; alive: boolean }) {
  return (
    <g fill={alive ? C.violet : C.faint}>
      <rect x={x - 9} y={y - 7} width={18} height={14} />
      <ellipse cx={x} cy={y + 7} rx={9} ry={3} />
      <ellipse cx={x} cy={y - 7} rx={9} ry={3} stroke="var(--surface)" />
    </g>
  )
}

export function CascadeViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="The Google Cloud outage in Paris, April 25 and 26, 2023, told from Google's own incident report. The clock counts hours and minutes since the leak began."
    >
      {(step) => {
        const leak = step >= 1 && step <= 5
        const fire = step >= 3 && step <= 5
        const powered = step < 4 || step === 6
        const region = step < 5 || step === 6
        return (
          <svg viewBox="0 0 360 236" role="img" aria-label={STEPS[step].text}>
            <Label x={8} y={14} anchor="start" color={C.ink}>
              {step === 0 ? 'before the leak' : `clock ${STEPS[step].clock}`}
            </Label>
            <rect x={8} y={24} width={176} height={186} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
            <path d="M8 74H184M8 146H184" stroke={C.ink} strokeWidth={2} />
            <Label x={96} y={42}>
              another company
            </Label>
            <path d="M8 56H184" stroke={C.blue} strokeWidth={6} opacity={0.6} />
            {leak && (
              <g stroke={C.blue} strokeWidth={2.5} strokeLinecap="round">
                <path d="M34 60V70M44 60V72M54 60V69" />
                <path d="M34 80V96M44 78V104M54 80V92M39 112V126M50 104V120" />
                {step >= 3 && <path d="M36 152V166M48 150V170M58 153V164" />}
              </g>
            )}
            {leak && <path d="M10 143H88" stroke={C.blue} strokeWidth={4} opacity={0.6} />}
            {step >= 3 && step <= 5 && <rect x={10} y={194} width={172} height={14} fill={C.blue} opacity={0.4} />}
            {[0, 1, 2, 3].map((i) => (
              <Rack key={i} x={20 + i * 26 + (i > 1 ? 14 : 0)} y={96} height={44} on={i < 2 ? step < 2 : powered} />
            ))}
            <Copy x={154} y={98} alive={powered} />
            <Copy x={154} y={126} alive={powered} />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={20 + i * 24} y={178} width={18} height={26} rx={2} fill="var(--surface)" stroke={C.amber} strokeWidth={2} />
                <path d={`M${26 + i * 24} 178V174H${32 + i * 24}V178`} fill="none" stroke={C.amber} strokeWidth={2} />
              </g>
            ))}
            <Label x={148} y={166}>
              batteries
            </Label>
            {fire && (
              <>
                <Flame x={40} y={180} size={24} />
                <Flame x={74} y={180} size={30} />
              </>
            )}
            {(step === 2 || fire) && (
              <path d="M120 142Q110 128 122 116T118 88" fill="none" stroke={C.muted} strokeWidth={5} opacity={0.35} strokeLinecap="round" />
            )}
            {!powered && <Cross x={96} y={118} size={22} />}
            <Label x={96} y={228}>
              building 1
            </Label>
            {[0, 1].map((i) => {
              const x = 206 + i * 78
              return (
                <g key={i}>
                  <rect x={x} y={104} width={66} height={106} fill="var(--surface-2)" stroke={region ? C.ink : C.rose} strokeWidth={2} />
                  <Rack x={x + 8} y={160} height={44} on={region} />
                  <Rack x={x + 36} y={160} height={44} on={region} />
                  {i === 0 && <Copy x={x + 33} y={132} alive />}
                  <Label x={x + 33} y={228}>
                    building {i + 2}
                  </Label>
                </g>
              )
            })}
            <Label x={278} y={48} color={region && powered ? C.aqua : C.rose}>
              {!region ? 'the region is down' : powered ? 'the region works' : 'two copies lost'}
            </Label>
            <Label x={278} y={66}>
              {powered ? 3 : 1} of 3 copies
            </Label>
          </svg>
        )
      }}
    </Stepper>
  )
}
