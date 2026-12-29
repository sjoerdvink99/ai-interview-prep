import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'Busway',
    text: 'Covered metal bars run above the row. A box clips on wherever a rack needs power, like a lamp on a track.',
    label: ['busway', '415 V AC'],
  },
  {
    title: 'Power shelf',
    text: 'Power supplies sit together on a shelf in the rack. They turn AC into DC at about 50 volts.',
    label: ['power shelf', 'about 50 V DC'],
  },
  {
    title: 'Busbar',
    text: 'One thick copper bar runs down the back. Every tray of computers slides in and clips onto it. There are no cables to plug in.',
    label: ['busbar', 'about 50 V DC'],
  },
  {
    title: 'Tray',
    text: 'Inside the tray, a converter lowers the voltage again. Many trays use 12 V for the next few centimeters.',
    label: ['tray', '12 V DC'],
  },
  {
    title: 'Chip',
    text: 'Small regulators beside the chip make the last step. They deliver less than one volt and more than a thousand amps.',
    label: ['chip', 'under 1 V DC'],
  },
]
const TRAYS = [0, 1, 2, 3, 4, 5, 6, 7]
const POINTS_AT = [22, 74, 128, 150, 200]

export function RackPathViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="The back of a rack for AI computers. Amber shows how far the power has come. The voltages are typical ones."
    >
      {(step) => {
        const lit = (from: number) => step >= from
        const stroke = (from: number) => (lit(from) ? C.amber : C.faint)
        const [name, volts] = STEPS[step].label
        return (
          <svg viewBox="0 0 360 270" role="img" aria-label={STEPS[step].text}>
            <rect x={8} y={14} width={232} height={14} rx={3} fill={C.amber} opacity={0.6} stroke={C.amber} strokeWidth={2} />
            <rect x={96} y={28} width={26} height={16} rx={2} fill="var(--surface-2)" stroke={C.amber} strokeWidth={2} />
            <line x1={109} x2={109} y1={44} y2={64} stroke={C.amber} strokeWidth={4} />
            <rect x={36} y={56} width={148} height={206} rx={5} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2.5} />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={44 + i * 27}
                y={64}
                width={24}
                height={20}
                rx={2}
                fill={lit(1) ? C.amber : C.faint}
                opacity={lit(1) ? 0.65 : 0.7}
              />
            ))}
            {TRAYS.map((i) => (
              <g key={i}>
                <rect
                  x={44}
                  y={94 + i * 20}
                  width={132}
                  height={15}
                  rx={2}
                  fill={lit(3) ? C.violet : C.faint}
                  opacity={lit(3) ? 0.3 : 0.45}
                  stroke={stroke(3)}
                />
                <rect x={62} y={98 + i * 20} width={12} height={7} fill={lit(4) ? C.violet : C.faint} />
                <rect x={146} y={98 + i * 20} width={12} height={7} fill={lit(4) ? C.violet : C.faint} />
                {lit(3) && <line x1={76} x2={144} y1={101.5 + i * 20} y2={101.5 + i * 20} stroke={C.amber} strokeWidth={2} />}
              </g>
            ))}
            <rect x={104} y={84} width={12} height={172} rx={2} fill={lit(2) ? C.amber : C.faint} />
            <path
              d={`M${step === 0 ? 240 : step === 2 ? 118 : step === 4 ? 160 : 178} ${POINTS_AT[step]}H252`}
              stroke={C.ink}
              strokeWidth={1.5}
            />
            <text className="viz-text" x={258} y={POINTS_AT[step]} style={{ fill: C.ink, fontWeight: 600 }}>
              {name}
            </text>
            <text className="viz-text" x={258} y={POINTS_AT[step] + 17}>
              {volts}
            </text>
          </svg>
        )
      }}
    </Stepper>
  )
}
