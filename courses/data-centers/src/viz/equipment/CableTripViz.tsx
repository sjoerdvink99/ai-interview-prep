import { range } from '@core/lib/math'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  { title: 'Home', text: 'A thin fiber or copper line runs from your home to your internet provider.' },
  {
    title: 'Meet-me room',
    text: 'Your provider rents a corner in a big data center. In the meet-me room, one short cable joins its network to the next one.',
  },
  { title: 'Landing station', text: 'Near the beach, the land cable joins the sea cable. The sea cable also gets its electricity here.' },
  {
    title: 'Under the sea',
    text: 'The cable lies on the seabed. Every few dozen kilometers an amplifier makes the tired light bright again.',
  },
  {
    title: 'The data center',
    text: 'On the other side the same steps run backwards. The message reaches a leaf switch, and then a server.',
  },
]

const GROUND = 112
const STOPS: [number, number][] = [
  [0, 62],
  [62, 118],
  [118, 142],
  [142, 262],
  [262, 354],
]

export function CableTripViz() {
  return (
    <Stepper steps={STEPS} caption="A message on its way to a data center across the ocean. The drawing is not to scale.">
      {(step) => {
        const [from, to] = STOPS[step]
        const on = (i: number) => (i === step ? 1 : 0.35)
        return (
          <svg viewBox="0 0 360 200" role="img" aria-label={STEPS[step].text}>
            <path d={`M142 ${GROUND + 6}H262L240 168H164Z`} fill={C.blue} opacity={0.25} />
            <path d={`M4 ${GROUND}H142L164 168H240L262 ${GROUND}H356`} fill="none" stroke={C.muted} strokeWidth={2} />
            <path
              d={`M30 ${GROUND + 8}H138L160 174H244L266 ${GROUND + 8}H330`}
              fill="none"
              stroke={C.orange}
              strokeWidth={4}
              strokeLinejoin="round"
              opacity={0.3}
            />
            <clipPath id="cable-trip-step">
              <rect x={from} y={0} width={to - from} height={200} />
            </clipPath>
            <path
              d={`M30 ${GROUND + 8}H138L160 174H244L266 ${GROUND + 8}H330`}
              fill="none"
              stroke={C.orange}
              strokeWidth={5}
              strokeLinejoin="round"
              clipPath="url(#cable-trip-step)"
            />
            <g opacity={on(0)}>
              <path d={`M12 ${GROUND}V84L30 68L48 84V${GROUND}Z`} fill={C.amber} />
              <rect x={25} y={94} width={10} height={18} fill="var(--surface)" />
            </g>
            <g opacity={on(1)}>
              <rect x={66} y={48} width={46} height={64} rx={2} fill={C.violet} />
              <path d="M72 66H84L94 88H106M72 88H84L94 66H106" stroke="var(--surface)" strokeWidth={2.5} fill="none" />
              {[72, 106].map((x) => [66, 88].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={3.5} fill="var(--surface)" />))}
            </g>
            <g opacity={on(2)}>
              <rect x={120} y={88} width={20} height={24} fill={C.aqua} />
              <path d="M116 88L130 78L144 88Z" fill={C.aqua} />
            </g>
            <g opacity={on(3)}>
              {range(3).map((i) => (
                <rect key={i} x={168 + i * 27} y={168} width={16} height={12} rx={5} fill={C.orange} stroke="var(--surface)" />
              ))}
              <path d={`M182 ${GROUND + 4}h38l-7 10h-24zM198 ${GROUND + 4}V96h10v${GROUND - 92}`} fill={C.muted} />
            </g>
            <g opacity={on(4)}>
              <rect x={264} y={88} width={18} height={24} fill={C.aqua} />
              <path d="M260 88L273 78L286 88Z" fill={C.aqua} />
              <rect x={294} y={66} width={60} height={46} rx={2} fill={C.violet} />
              {range(4).map((i) => (
                <rect key={i} x={300 + i * 13} y={76} width={9} height={30} rx={1} fill="var(--surface)" opacity={0.75} />
              ))}
            </g>
            <text x={Math.min(300, Math.max(34, (from + to) / 2))} y={30} fontSize={13} fontWeight={600} textAnchor="middle" fill={C.ink}>
              {STEPS[step].title}
            </text>
          </svg>
        )
      }}
    </Stepper>
  )
}
