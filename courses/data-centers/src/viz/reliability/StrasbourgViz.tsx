import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Flame, Label } from './parts'

const STEPS = [
  {
    clock: '00:35',
    title: 'Two rooms catch fire',
    text: 'On the ground floor of SBG2, a battery room and a separate UPS room catch fire at almost the same moment. The alarm works.',
  },
  {
    clock: '00:50',
    title: 'Smoke on every floor',
    text: 'The building was made to let outside air flow through it, which keeps cooling cheap. Now the same openings carry smoke to all six levels in 15 minutes.',
  },
  {
    clock: '00:59',
    title: 'Firefighters arrive, but the power is on',
    text: 'They see electric arcs, which are sparks that jump through the air. Large amounts of water must wait until the power is off. There is no easy main switch.',
  },
  {
    clock: '01:42',
    title: 'The first floor burns',
    text: 'The fire has the whole first floor. The floors are made of treated wood. There are no sprinklers, and the one fire hydrant gives too little water.',
  },
  {
    clock: '02:00',
    title: 'All of SBG2 is on fire',
    text: 'Less than an hour and a half after the alarm, the whole building burns. The fire starts to reach the neighbors.',
  },
  {
    clock: '02:57',
    title: 'A fire boat arrives',
    text: 'The site is safe to spray from about 02:30. A boat pumps water straight from the harbor and helps to save the other buildings.',
  },
  {
    clock: '10:02',
    title: 'The fire is out',
    text: 'SBG2 is destroyed. SBG1 loses 4 of its 12 rooms. SBG3 stands behind a wall built to resist fire for two hours and is hurt less. Nobody is injured.',
  },
] as const

const LEVEL = 24
const FLOOR = 196
const SBG2_FIRE = [0, 0, 0, 1, 5, 5, -1]

function Building({ x, width, levels, name, dead }: { x: number; width: number; levels: number; name: string; dead?: boolean }) {
  return (
    <g>
      {Array.from({ length: levels }, (_, level) => (
        <rect
          key={level}
          x={x}
          y={FLOOR - (level + 1) * LEVEL}
          width={width}
          height={LEVEL}
          fill={dead ? C.muted : 'var(--surface-2)'}
          stroke={C.ink}
          strokeWidth={1.5}
          opacity={dead ? 0.55 : 1}
        />
      ))}
      <Label x={x + width / 2} y={FLOOR + 16}>
        {name}
      </Label>
    </g>
  )
}

export function StrasbourgViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="The night of March 10, 2021 at the OVHcloud site in Strasbourg, from the report of the French accident investigators (BEA-RI, May 2022). The drawing is a sketch, not to scale."
    >
      {(step) => {
        const burningUpTo = SBG2_FIRE[step]
        const spreading = step === 4 || step === 5
        return (
          <svg viewBox="0 0 360 226" role="img" aria-label={STEPS[step].text}>
            <Label x={8} y={14} anchor="start" color={C.ink}>
              {STEPS[step].clock}
            </Label>
            <line x1={0} x2={360} y1={FLOOR} y2={FLOOR} stroke={C.muted} strokeWidth={2} />
            <Building x={56} width={66} levels={3} name="SBG1" />
            <Building x={144} width={88} levels={6} name="SBG2" dead={step === 6} />
            <Building x={258} width={92} levels={6} name="SBG3" />
            <rect x={250} y={FLOOR - 6 * LEVEL - 4} width={6} height={6 * LEVEL + 4} fill={C.ink} />
            {step === 6 && <rect x={100} y={FLOOR - 72} width={22} height={72} fill={C.muted} opacity={0.55} />}
            {step >= 1 && step <= 5 && (
              <g fill="none" stroke={C.muted} strokeWidth={7} opacity={0.35} strokeLinecap="round">
                {Array.from({ length: 5 }, (_, i) => (
                  <path key={i} d={`M156 ${FLOOR - 34 - i * LEVEL}q14 -8 28 0t36 -2`} />
                ))}
                <path d="M188 48Q178 36 192 26T188 10" />
              </g>
            )}
            {burningUpTo >= 0 &&
              Array.from({ length: burningUpTo + 1 }, (_, level) => (
                <g key={level}>
                  <Flame x={166} y={FLOOR - 1 - level * LEVEL} size={20} />
                  <Flame x={208} y={FLOOR - 1 - level * LEVEL} size={20} />
                  {level === 1 && <Flame x={187} y={FLOOR - 1 - level * LEVEL} size={20} />}
                </g>
              ))}
            {spreading && <Flame x={114} y={FLOOR - 26} size={20} />}
            {step === 2 && (
              <path d="M184 176l7 6l-7 3l8 7" fill="none" stroke={C.amber} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
            )}
            {step >= 2 && step <= 4 && (
              <g>
                <rect x={6} y={174} width={34} height={16} rx={2} fill={C.rose} />
                <circle cx={14} cy={192} r={4} fill={C.ink} />
                <circle cx={32} cy={192} r={4} fill={C.ink} />
              </g>
            )}
            {step === 5 && (
              <>
                <path d="M30 180Q80 -20 164 92" fill="none" stroke={C.blue} strokeWidth={4} strokeDasharray="8 5" />
                <rect x={0} y={FLOOR} width={48} height={18} fill={C.blue} opacity={0.35} />
                <path d="M4 186H44L38 202H10Z" fill={C.rose} />
              </>
            )}
          </svg>
        )
      }}
    </Stepper>
  )
}
