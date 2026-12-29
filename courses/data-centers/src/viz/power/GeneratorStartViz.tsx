import { engineSpeed, FULL_SPEED } from '../../lib/power'
import { linspace } from '@core/lib/math'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Rack } from './Rack'

const STEPS = [
  {
    title: 'The signal',
    text: 'The engine stands still. An electric heater keeps it warm day and night, because a cold diesel starts badly.',
    at: 0,
  },
  {
    title: 'A battery turns it over',
    text: 'An electric motor, fed by a small battery, turns the engine slowly until the fuel catches fire.',
    at: 4,
  },
  {
    title: 'Up to speed',
    text: 'The engine speeds up to exactly 1,800 turns a minute. That speed sets the 60 Hz of the US grid. In Europe it is 1,500 for 50 Hz.',
    at: 10,
  },
  {
    title: 'It takes the load',
    text: 'The switch closes and the racks lean on the engine. It slows for a moment, like a cyclist who starts to climb.',
    at: 15,
  },
  { title: 'Steady', text: 'The engine burns more fuel and gets its speed back. It can now run for as long as there is fuel.', at: 20 },
]
const END = 22
const x = (t: number) => 14 + (t / END) * 332
const y = (speed: number) => 252 - (speed / FULL_SPEED) * 66
const curve = (end: number) =>
  linspace(0, end, Math.max(2, Math.round(end * 8)))
    .map((t, i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)} ${y(engineSpeed(t)).toFixed(1)}`)
    .join('')

export function GeneratorStartViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="A diesel generator from standstill to full work. Below is the speed of the engine over 22 seconds. The curve is invented to show the shape."
    >
      {(step) => {
        const { at } = STEPS[step]
        const turning = step > 0
        const burning = step > 1
        const loaded = step > 2
        const speed = engineSpeed(at)
        return (
          <svg viewBox="0 0 360 264" role="img" aria-label={STEPS[step].text}>
            <rect x={14} y={44} width={22} height={74} rx={3} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
            {[0, 1, 2, 3, 4].map((i) => (
              <line key={i} x1={18} x2={32} y1={54 + i * 13} y2={54 + i * 13} stroke={C.muted} strokeWidth={2} />
            ))}
            <rect
              x={44}
              y={58}
              width={118}
              height={60}
              rx={5}
              fill="var(--surface-2)"
              stroke={burning ? C.amber : C.muted}
              strokeWidth={2.5}
            />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i}>
                <rect x={52 + i * 18} y={46} width={12} height={34} rx={2} fill="var(--surface)" stroke={C.muted} strokeWidth={1.5} />
                <rect
                  x={53 + i * 18}
                  y={turning && i % 2 ? 48 : 62}
                  width={10}
                  height={16}
                  rx={1}
                  fill={burning ? C.rose : C.faint}
                  opacity={burning ? 0.7 : 1}
                />
              </g>
            ))}
            <line x1={162} x2={184} y1={98} y2={98} stroke={C.ink} strokeWidth={7} />
            <circle cx={214} cy={88} r={31} fill="var(--surface-2)" stroke={burning ? C.amber : C.muted} strokeWidth={2.5} />
            <path
              d="M214 62V114M188 88H240"
              stroke={burning ? C.amber : C.muted}
              strokeWidth={5}
              transform={`rotate(${turning ? 30 * step : 0} 214 88)`}
            />
            <path d="M20 118V126H240V118" fill="none" stroke={C.muted} strokeWidth={3} />
            <path d="M150 58V24H166" fill="none" stroke={C.muted} strokeWidth={5} />
            {burning && (
              <g fill={C.muted} opacity={0.45}>
                <circle cx={176} cy={22} r={5} />
                <circle cx={190} cy={17} r={7} />
              </g>
            )}
            <line x1={246} x2={300} y1={88} y2={88} stroke={loaded ? C.amber : C.faint} strokeWidth={loaded ? 5 : 3} />
            <Rack x={300} y={48} width={46} height={76} on={loaded} />
            <text className="viz-text" x={103} y={144} textAnchor="middle">
              engine
            </text>
            <text className="viz-text" x={214} y={144} textAnchor="middle">
              alternator
            </text>
            <text className="viz-text" x={323} y={144} textAnchor="middle">
              racks
            </text>
            <text className="viz-text" x={14} y={174}>
              {Math.round(speed).toLocaleString('en-US')} turns a minute
            </text>
            <line x1={14} x2={346} y1={252} y2={252} stroke={C.faint} />
            <path d={curve(END)} fill="none" stroke={C.faint} strokeWidth={2.5} />
            {at > 0 && <path d={curve(at)} fill="none" stroke={C.amber} strokeWidth={3} />}
            <circle cx={x(at)} cy={y(speed)} r={5.5} fill={C.amber} />
          </svg>
        )
      }}
    </Stepper>
  )
}
