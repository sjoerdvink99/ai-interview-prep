import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Rack } from './Rack'

const STEPS = [
  {
    title: 'A normal day',
    text: 'The grid feeds the racks through the UPS. The battery is full and the generator is off.',
    clock: 'before',
    charge: 1,
    source: 'grid',
  },
  {
    title: 'The grid fails',
    text: 'The UPS notices at once and draws on its battery. The computers feel nothing. The clock starts.',
    clock: '0 s',
    charge: 1,
    source: 'battery',
  },
  {
    title: 'Wait a moment',
    text: 'Many failures last less than a second. The controls wait a few seconds, and then they tell the generator to start.',
    clock: '3 s',
    charge: 0.99,
    source: 'battery',
  },
  {
    title: 'The generator is up to speed',
    text: 'The engine runs and its voltage is steady. It is not connected yet, so the battery still does all the work.',
    clock: '20 s',
    charge: 0.93,
    source: 'battery',
  },
  {
    title: 'The switch moves over',
    text: 'The transfer switch lets go of the dead grid and connects the generator. The generator carries the racks and refills the battery.',
    clock: '30 s',
    charge: 0.9,
    source: 'generator',
  },
  {
    title: 'The grid is back',
    text: 'The controls wait until the grid has been steady for a while. Then the switch moves back. The battery covers that short gap as well.',
    clock: '2 hours',
    charge: 1,
    source: 'grid',
  },
] as const

const ENGINE_RUNS = [false, false, false, true, true, true]

export function PowerCutViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="A power cut from start to finish. The battery holds five minutes in this example. The seconds are invented, but the order is real."
    >
      {(step) => {
        const { clock, charge, source } = STEPS[step]
        const gridDead = step > 0 && step < 5
        const live = (on: boolean, color: string = C.amber) => ({ stroke: on ? color : C.faint, strokeWidth: on ? 5 : 3, fill: 'none' })
        const fromInput = source !== 'battery'
        return (
          <svg viewBox="0 0 360 250" role="img" aria-label={STEPS[step].text}>
            <path
              d="M34 92L46 24L58 92M30 42H62M34 58H58M40 58L55 76M52 58L37 76"
              stroke={gridDead ? C.muted : C.amber}
              strokeWidth={2.5}
              fill="none"
            />
            {gridDead && <path d="M28 34L64 84M64 34L28 84" stroke={C.rose} strokeWidth={4} />}
            <text className="viz-text" x={46} y={110} textAnchor="middle">
              grid
            </text>
            <rect
              x={14}
              y={170}
              width={64}
              height={38}
              rx={5}
              fill="var(--surface-2)"
              stroke={ENGINE_RUNS[step] ? C.amber : C.muted}
              strokeWidth={2.5}
            />
            <path d="M26 170V156H34V170" fill="none" stroke={ENGINE_RUNS[step] ? C.amber : C.muted} strokeWidth={2.5} />
            {ENGINE_RUNS[step] && (
              <g fill={C.muted} opacity={0.5}>
                <circle cx={32} cy={148} r={4} />
                <circle cx={38} cy={139} r={5.5} />
                <circle cx={47} cy={129} r={7} />
              </g>
            )}
            <text className="viz-text" x={46} y={194} textAnchor="middle">
              {ENGINE_RUNS[step] ? 'running' : 'off'}
            </text>
            <text className="viz-text" x={46} y={226} textAnchor="middle">
              generator
            </text>
            <path d="M66 70H124" {...live(!gridDead)} />
            <path d="M78 189H100V130H124" {...live(ENGINE_RUNS[step])} />
            <path
              d={source === 'generator' ? 'M124 130L156 100' : 'M124 70L156 100'}
              stroke={C.ink}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <circle cx={124} cy={70} r={5} fill={C.ink} />
            <circle cx={124} cy={130} r={5} fill={C.ink} />
            <circle cx={156} cy={100} r={5} fill={C.ink} />
            <text className="viz-text" x={106} y={150}>
              transfer switch
            </text>
            <path d="M161 100H196" {...live(fromInput)} />
            <path d="M252 100H296" {...live(true, source === 'battery' ? C.aqua : C.amber)} />
            <path d="M224 122V166" {...live(true, C.aqua)} />
            <rect x={196} y={78} width={56} height={44} rx={6} fill="var(--surface-2)" stroke={C.aqua} strokeWidth={2.5} />
            <text className="viz-text" x={224} y={104} textAnchor="middle">
              UPS
            </text>
            <rect x={196} y={166} width={52} height={34} rx={4} fill="none" stroke={C.aqua} strokeWidth={2.5} />
            <rect x={248} y={176} width={5} height={14} fill={C.aqua} />
            <rect x={200} y={170} width={44 * charge} height={26} rx={2} fill={C.aqua} opacity={0.5} />
            <text className="viz-text" x={224} y={218} textAnchor="middle">
              battery {Math.round(charge * 100)}%
            </text>
            <Rack x={296} y={56} width={52} height={96} on />
            <text className="viz-text" x={322} y={170} textAnchor="middle">
              racks on
            </text>
            <text x={348} y={32} textAnchor="end" fontSize={22} fontWeight={600} fill={C.ink}>
              {clock}
            </text>
          </svg>
        )
      }}
    </Stepper>
  )
}
