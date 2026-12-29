import { range } from '@core/lib/math'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'A connector drips',
    text: 'Every tray plugs into the pipes at the back of the rack. Those connectors are where most joints are, so they are the place to watch. One of them starts to drip.',
  },
  {
    title: 'The tray at the bottom gets wet',
    text: 'The drops run down into a tray under the rack. A sensor in the tray notices the liquid and raises an alarm.',
  },
  {
    title: 'The valve closes',
    text: 'A valve cuts this rack off from the pipes. The other racks keep their coolant.',
  },
  {
    title: 'The rack switches off',
    text: 'With no flow, the chips would overheat within seconds. So the rack shuts down, and other machines take over its work.',
  },
]
const LEAK = 2

export function LeakViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="A leak in a liquid-cooled rack, seen from the side. This is an example of a safe response. Sites differ in how much happens automatically."
    >
      {(step) => (
        <svg viewBox="0 0 360 226" role="img" aria-label={STEPS[step].text}>
          <rect x={60} y={14} width={150} height={168} rx={5} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
          {range(5).map((i) => (
            <g key={i}>
              <rect x={70} y={24 + i * 30} width={118} height={22} rx={3} fill={C.violet} opacity={step === 3 ? 0.12 : 0.45} />
              <circle cx={80} cy={35 + i * 30} r={3} fill={step === 3 ? C.muted : C.aqua} />
              <rect x={188} y={30 + i * 30} width={26} height={10} fill={i === LEAK ? C.rose : C.muted} />
            </g>
          ))}
          <path d="M220 20V204" stroke={C.blue} strokeWidth={12} opacity={step >= 2 ? 0.25 : 1} />
          <path d="M226 198H350" stroke={C.blue} strokeWidth={12} />
          <g>
            <path d="M262 184L294 212V184L262 212Z" fill={step >= 2 ? C.rose : C.aqua} stroke="var(--surface)" strokeWidth={2} />
            <text className="viz-text" x={278} y={174} textAnchor="middle">
              {step >= 2 ? 'valve closed' : 'valve open'}
            </text>
          </g>
          {range(step >= 2 ? 1 : 4).map((i) => (
            <path key={i} d={`M201 ${102 + i * 22}q7 10 0 15q-7 -5 0 -15Z`} fill={C.blue} />
          ))}
          <path d="M50 188V206H212V188" fill="none" stroke={C.ink} strokeWidth={3} />
          {step >= 1 && <rect x={52} y={196} width={158} height={9} fill={C.blue} opacity={0.6} />}
          <circle cx={30} cy={197} r={9} fill={step >= 1 ? C.rose : C.faint} />
          <text className="viz-text" x={30} y={180} textAnchor="middle">
            {step >= 1 ? 'alarm' : 'sensor'}
          </text>
          <text className="viz-text" x={234} y={99}>
            leaking connector
          </text>
          <text className="viz-text" x={132} y={222} textAnchor="middle">
            drip tray
          </text>
        </svg>
      )}
    </Stepper>
  )
}
