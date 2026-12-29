import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Flame, Label, Person, Rack } from './parts'

const STEPS = [
  {
    title: 'The room sniffs its own air',
    text: 'A thin pipe with small holes runs along the ceiling. A pump sucks air through it into a detector, day and night.',
  },
  {
    title: 'A cable gets too hot',
    text: 'The plastic around a cable starts to smolder. There is no flame yet, and a person would see nothing. A few smoke particles rise into the pipe.',
  },
  {
    title: 'An early warning',
    text: 'The detector counts the particles and warns the staff. Someone walks in, finds the hot rack and switches it off. Most cases end here.',
  },
  {
    title: 'A real alarm',
    text: 'If the smoke keeps growing, a second detector confirms it. A siren tells people to leave. The fans stop and the air ducts close.',
  },
  {
    title: 'The gas comes out',
    text: 'Bottles release gas into the closed room, usually within about a minute. The share of oxygen drops from 21% to about 12%, and the flames die.',
  },
  {
    title: 'Wait, then air the room',
    text: 'The doors stay shut while hot parts cool down. If air came back too soon, the fire could start again. Then firefighters check and air the room.',
  },
] as const

const DETECTOR = ['', '', C.amber, C.rose, C.rose, C.amber]

export function RoomFireViz() {
  return (
    <Stepper steps={STEPS} caption="A server room cut open from the side. The exact order and timing differ per site and per country.">
      {(step) => {
        const burning = step === 3
        const gas = step >= 4
        return (
          <svg viewBox="0 0 360 232" role="img" aria-label={STEPS[step].text}>
            <rect x={70} y={20} width={282} height={186} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2.5} />
            {gas && <rect x={72} y={22} width={278} height={182} fill={C.aqua} opacity={step === 4 ? 0.28 : 0.16} />}
            <path d="M22 116V108H42V116M32 108V34H330" fill="none" stroke={gas ? C.aqua : C.muted} strokeWidth={4} />
            {[175, 240, 305].map((x) => (
              <g key={x}>
                <path d={`M${x - 5} 34H${x + 5}L${x + 8} 42H${x - 8}Z`} fill={gas ? C.aqua : C.muted} />
                {step === 4 && (
                  <path
                    d={`M${x - 5} 46L${x - 20} 76M${x} 46V82M${x + 5} 46L${x + 20} 76`}
                    stroke={C.aqua}
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                )}
              </g>
            ))}
            {[14, 34].map((x) => (
              <g key={x}>
                <rect x={x} y={124} width={16} height={74} rx={7} fill={C.aqua} opacity={step === 5 ? 0.2 : 0.6} />
                <rect x={x + 5} y={116} width={6} height={8} fill={C.muted} />
              </g>
            ))}
            <Label x={32} y={222}>
              gas
            </Label>
            <path d="M92 58H336" stroke={C.ink} strokeWidth={2.5} />
            {[120, 170, 220, 270, 320].map((x) => (
              <circle key={x} cx={x} cy={58} r={3.5} fill="var(--surface)" stroke={C.ink} strokeWidth={1.5} />
            ))}
            <rect x={78} y={48} width={18} height={22} rx={3} fill={DETECTOR[step] || 'var(--surface)'} stroke={C.ink} strokeWidth={1.5} />
            <Label x={100} y={80} anchor="start">
              detector
            </Label>
            {[0, 1, 2, 3].map((i) => (
              <Rack key={i} x={160 + i * 34} y={136} width={28} height={68} on={step < 2 || (i !== 2 && step < 4)} />
            ))}
            {(step === 1 || step === 2) && (
              <path
                d="M242 134Q234 118 244 104T236 76T222 62"
                fill="none"
                stroke={C.muted}
                strokeWidth={4}
                opacity={0.45}
                strokeLinecap="round"
              />
            )}
            {(step === 1 || step === 2) && <circle cx={242} cy={158} r={6} fill={C.rose} />}
            {burning && (
              <>
                <path d="M100 100Q160 84 220 98T340 92" fill="none" stroke={C.muted} strokeWidth={20} opacity={0.3} strokeLinecap="round" />
                <Flame x={242} y={148} size={38} />
              </>
            )}
            {step === 2 && <Person x={214} y={204} />}
            {step === 3 && <Person x={104} y={204} />}
            {step === 3 && (
              <Label x={130} y={130} anchor="middle" color={C.rose}>
                leave now
              </Label>
            )}
            <Label x={210} y={222}>
              {step === 4 || step === 5 ? 'about 12% oxygen' : '21% oxygen'}
            </Label>
          </svg>
        )
      }}
    </Stepper>
  )
}
