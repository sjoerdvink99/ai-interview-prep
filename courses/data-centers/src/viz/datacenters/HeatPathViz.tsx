import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  { title: 'The chip gets hot', text: 'All the power that goes into the chip turns into heat.' },
  {
    title: 'The cold plate takes the heat',
    text: 'A metal plate with tiny channels sits on the chip. Water flows through it and warms up.',
  },
  {
    title: 'The heat changes loops',
    text: 'In the CDU the warm water passes along the water of the building. Only the heat crosses. The two waters never mix.',
  },
  { title: 'The building carries it outside', text: 'Pumps push the warm building water through pipes to the roof or the yard.' },
  {
    title: 'The heat leaves',
    text: 'Fans blow outside air past the pipes. The air takes the heat, and the cooled water flows back for more.',
  },
]

const HOT = 'M58 118V52H156V80'
const COLD = 'M156 132V170H58V146'
const HOT_OUT = 'M184 80V52H262'
const COLD_OUT = 'M262 170H184V132'

export function HeatPathViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="The route of the heat in a building with liquid cooling. Rose pipes are warm and blue pipes are cooler."
    >
      {(step) => {
        const warm = (from: number) => (step >= from ? C.rose : C.faint)
        const cool = (from: number) => (step >= from ? C.blue : C.faint)
        return (
          <svg viewBox="0 0 360 220" role="img" aria-label={STEPS[step].text}>
            <path d="M226 200V24H4V200" fill="none" stroke={C.muted} strokeWidth={2} strokeDasharray="6 5" />
            <line x1={0} x2={360} y1={200} y2={200} stroke={C.muted} />
            <g fill="none" strokeWidth={7} strokeLinejoin="round">
              <path d={HOT} stroke={warm(1)} />
              <path d={COLD} stroke={cool(1)} />
              <path d={HOT_OUT} stroke={warm(3)} />
              <path d={COLD_OUT} stroke={cool(3)} />
            </g>
            <rect x={26} y={118} width={64} height={12} rx={2} fill={C.muted} />
            <rect x={34} y={132} width={48} height={14} rx={2} fill={C.rose} opacity={0.95} />
            {step === 0 && <path d="M46 112q-6 -7 0 -14t0 -14M70 112q-6 -7 0 -14t0 -14" fill="none" stroke={C.rose} strokeWidth={3} />}
            <rect
              x={142}
              y={80}
              width={56}
              height={52}
              rx={4}
              fill="var(--surface-2)"
              stroke={step === 2 ? C.orange : C.muted}
              strokeWidth={step === 2 ? 3 : 2}
            />
            <path d="M156 86V126M184 86V126" stroke={warm(2)} strokeWidth={5} />
            {step >= 2 && <path d="M160 106H178M172 100L179 106L172 112" fill="none" stroke={C.rose} strokeWidth={2.5} />}
            <rect x={262} y={42} width={78} height={138} rx={4} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
            {[70, 111, 152].map((y) => (
              <g key={y} fill="none" stroke={step === 4 ? C.ink : C.muted} strokeWidth={2}>
                <circle cx={301} cy={y} r={16} />
                <path d={`M290 ${y - 11}L312 ${y + 11}M312 ${y - 11}L290 ${y + 11}`} />
              </g>
            ))}
            {step === 4 && (
              <path
                d="M296 36q-6 -7 0 -14t0 -14M312 36q-6 -7 0 -14t0 -14M328 36q-6 -7 0 -14t0 -14"
                fill="none"
                stroke={C.rose}
                strokeWidth={3}
              />
            )}
            <text className="viz-text" x={58} y={216} textAnchor="middle">
              chip and plate
            </text>
            <text className="viz-text" x={170} y={216} textAnchor="middle">
              CDU
            </text>
            <text className="viz-text" x={301} y={216} textAnchor="middle">
              dry cooler
            </text>
            <text className="viz-text" x={12} y={18}>
              inside
            </text>
            <text className="viz-text" x={236} y={18}>
              outside
            </text>
          </svg>
        )
      }}
    </Stepper>
  )
}
