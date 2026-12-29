import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  { title: 'Running', text: 'The breaker is closed and power flows to the pump. Nobody may open the pump now.' },
  { title: 'Switch off', text: 'The technician tells the control room and opens the breaker. The pump stops.' },
  { title: 'Lock and tag', text: 'They put their own padlock on the breaker and hang up a tag with their name. They keep the only key.' },
  { title: 'Prove it is dead', text: 'They measure at the pump. The meter must show zero before anyone touches a wire.' },
  { title: 'Do the work', text: 'Someone upstairs sees a pump that is off and wants to switch it on. The padlock stops them.' },
  {
    title: 'Unlock',
    text: 'The tools are out and everyone is clear. The same person who placed the lock takes it off, and the pump starts.',
  },
]

export function LockViz() {
  return (
    <Stepper steps={STEPS} caption="Lockout, one step at a time. A lock protects the person who holds its key.">
      {(step) => {
        const on = step === 0 || step === 5
        const locked = step >= 2 && step <= 4
        const wire = { stroke: on ? C.amber : C.faint, strokeWidth: on ? 5 : 3, fill: 'none' }
        return (
          <svg viewBox="0 0 360 200" role="img" aria-label={STEPS[step].text}>
            <path d="M10 46H60" stroke={C.amber} strokeWidth={5} />
            <text className="viz-text" x={8} y={34}>
              power
            </text>
            <rect x={60} y={16} width={92} height={150} rx={5} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
            <text className="viz-text" x={106} y={184} textAnchor="middle">
              breaker
            </text>
            <circle cx={106} cy={32} r={6} fill={on ? C.amber : C.faint} />
            <rect x={86} y={50} width={40} height={76} rx={4} fill="var(--surface)" stroke={C.muted} strokeWidth={1.5} />
            <rect x={91} y={on ? 55 : 93} width={30} height={28} rx={3} fill={on ? C.amber : C.muted} />
            <text className="viz-text" x={106} y={on ? 108 : 76} textAnchor="middle">
              {on ? 'on' : 'off'}
            </text>
            {locked && (
              <g>
                <path d="M96 128v-8a10 10 0 0 1 20 0v8" fill="none" stroke={C.ink} strokeWidth={4} />
                <rect x={90} y={128} width={32} height={25} rx={3} fill={C.rose} />
                <circle cx={106} cy={139} r={3} fill="var(--surface)" />
                <path d="M122 140l12 6" stroke={C.muted} strokeWidth={1.5} />
                <g transform="translate(132 142)">
                  <rect width={44} height={30} rx={3} fill="var(--surface)" stroke={C.rose} strokeWidth={2} />
                  <path d="M7 10h30M7 19h20" stroke={C.muted} strokeWidth={2} />
                </g>
              </g>
            )}
            <path d="M152 74H252" {...wire} />
            <circle cx={286} cy={90} r={34} fill="var(--surface-2)" stroke={on ? C.blue : C.muted} strokeWidth={3} />
            <path d="M274 74l28 16l-28 16Z" fill={on ? C.blue : C.muted} opacity={on ? 1 : 0.5} />
            <path d="M286 56V20H352M286 124v30H352" fill="none" stroke={on ? C.blue : C.faint} strokeWidth={7} />
            <text className="viz-text" x={300} y={184} textAnchor="middle">
              pump
            </text>
            {step === 3 && (
              <g>
                <rect x={176} y={92} width={54} height={44} rx={5} fill="var(--surface)" stroke={C.ink} strokeWidth={2} />
                <text className="viz-word" x={203} y={119} textAnchor="middle" fill={C.aqua}>
                  0 V
                </text>
                <path d="M230 102q14 -18 24 -14M230 112q14 -6 24 -6" fill="none" stroke={C.rose} strokeWidth={2} />
              </g>
            )}
            {step === 4 && (
              <g>
                <circle cx={214} cy={96} r={9} fill={C.violet} />
                <path d="M200 140v-18a14 13 0 0 1 28 0v18Z" fill={C.violet} />
                <path d="M226 118L256 100" stroke={C.violet} strokeWidth={6} strokeLinecap="round" />
              </g>
            )}
          </svg>
        )
      }}
    </Stepper>
  )
}
