import { phasePower, phaseVoltage } from '../../lib/electricity'
import { linspace } from '@core/lib/math'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'Direct current',
    text: 'A battery always pushes the same way with the same strength. This is DC. Chips run on it. The power never dips.',
  },
  {
    title: 'Alternating current',
    text: 'The grid pushes and pulls 50 times a second in Europe and 60 times in the US. This is AC. Every time the push passes zero, the power drops to nothing.',
  },
  {
    title: 'Three phases',
    text: 'Three wires carry the same wave, each a third of a turn later. When one is at zero, the other two are working. The total power in amber is steady.',
  },
]

const W = 360
const TURNS = linspace(0, 2, 161)
const COLORS = [C.blue, C.aqua, C.violet]
const x = (turn: number) => 12 + (turn / 2) * (W - 24)
const line = (y: (turn: number) => number) => TURNS.map((t, i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(t).toFixed(1)}`).join('')

export function PhasesViz() {
  return (
    <Stepper steps={STEPS} caption="The top shows the push on each wire over two full turns. The bottom shows the power that arrives.">
      {(step) => {
        const phases = step === 2 ? 3 : 1
        const volts = (turn: number, phase: number) => (step === 0 ? 0.8 : phaseVoltage(turn, phase))
        const power = (turn: number) => (step === 0 ? 1 : phasePower(turn, phases) / (step === 2 ? 1.5 : 1))
        return (
          <svg viewBox={`0 0 ${W} 250`} role="img" aria-label={STEPS[step].text}>
            <text className="viz-text" x={12} y={14}>
              push on the wire
            </text>
            <line x1={12} x2={W - 12} y1={78} y2={78} stroke={C.faint} />
            {COLORS.slice(0, phases).map((color, phase) => (
              <path key={color} d={line((t) => 78 - volts(t, phase) * 48)} fill="none" stroke={color} strokeWidth={2.5} />
            ))}
            <text className="viz-text" x={12} y={160}>
              power that arrives
            </text>
            <path d={`${line((t) => 236 - power(t) * 60)}L${x(2)} 236L${x(0)} 236Z`} fill={C.amber} opacity={0.35} />
            <path d={line((t) => 236 - power(t) * 60)} fill="none" stroke={C.amber} strokeWidth={2.5} />
            <line x1={12} x2={W - 12} y1={236} y2={236} stroke={C.faint} />
          </svg>
        )
      }}
    </Stepper>
  )
}
