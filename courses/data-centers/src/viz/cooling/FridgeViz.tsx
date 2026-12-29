import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Pointer } from './shared'

const STEPS = [
  {
    title: 'Boil it cold',
    text: 'Water from the hall passes the cold refrigerant. The refrigerant boils at about 5 °C and soaks up the heat. The water leaves colder. This part is the evaporator.',
  },
  {
    title: 'Squeeze it',
    text: 'The compressor squeezes the gas. Squeezing makes it hot, about 50 °C, like a bicycle pump that warms up in your hand. Almost all the electricity goes in here.',
  },
  {
    title: 'Let it cool outside',
    text: 'The gas is now hotter than the outside air, so its heat flows out by itself. The gas turns back into liquid. This part is the condenser.',
  },
  {
    title: 'Let it go',
    text: 'The warm liquid passes a narrow valve. The pressure drops, and the liquid turns cold, like spray from a can. Now it can boil again, and the loop starts over.',
  },
]
const PARTS = [
  { x: 92, y: 118, name: 'evaporator', color: C.blue },
  { x: 180, y: 42, name: 'compressor', color: C.amber },
  { x: 268, y: 118, name: 'condenser', color: C.rose },
  { x: 180, y: 194, name: 'valve', color: C.aqua },
]
const PIPES = [
  { d: 'M92 84V42H156', color: C.blue, step: 0 },
  { d: 'M204 42H268V84', color: C.rose, step: 1 },
  { d: 'M268 152V194H198', color: C.orange, step: 2 },
  { d: 'M162 194H92V152', color: C.blue, step: 3 },
]
const coil = (x: number) => `M${x} 84v6l-16 5l32 9l-32 9l32 9l-32 9l32 9l-16 5v7`

export function FridgeViz() {
  return (
    <Stepper steps={STEPS} caption="The loop inside every fridge, air conditioner and chiller. The temperatures are typical examples.">
      {(step) => (
        <svg viewBox="0 0 360 232" role="img" aria-label={STEPS[step].text}>
          <rect x={0} y={0} width={136} height={232} rx={10} fill={C.blue} opacity={0.08} />
          <rect x={224} y={0} width={136} height={232} rx={10} fill={C.rose} opacity={0.08} />
          <text className="viz-text" x={10} y={20}>
            data hall
          </text>
          <text className="viz-text" x={350} y={20} textAnchor="end">
            outside
          </text>
          {PIPES.map((pipe) => (
            <path
              key={pipe.d}
              d={pipe.d}
              fill="none"
              stroke={pipe.color}
              strokeWidth={pipe.step === step ? 9 : 5}
              opacity={pipe.step === step ? 1 : 0.55}
            />
          ))}
          {[0, 2].map((part) => (
            <g key={part} opacity={step === part ? 1 : 0.55}>
              <rect
                x={PARTS[part].x - 24}
                y={80}
                width={48}
                height={76}
                rx={8}
                fill="var(--surface)"
                stroke={PARTS[part].color}
                strokeWidth={step === part ? 4 : 2}
              />
              <path d={coil(PARTS[part].x)} fill="none" stroke={PARTS[part].color} strokeWidth={4} />
            </g>
          ))}
          <g opacity={step === 1 ? 1 : 0.55}>
            <circle cx={180} cy={42} r={24} fill="var(--surface)" stroke={C.amber} strokeWidth={step === 1 ? 5 : 2} />
            <path d="M168 30L192 36V48L168 54Z" fill={C.amber} />
          </g>
          <g opacity={step === 3 ? 1 : 0.55}>
            <path d="M162 182L198 206V182L162 206Z" fill={C.aqua} stroke="var(--surface)" strokeWidth={1} />
          </g>
          <Pointer
            color={C.rose}
            width={step === 0 ? 7 : 3}
            opacity={step === 0 ? 1 : 0.4}
            points={[
              [12, 118],
              [62, 118],
            ]}
          />
          <Pointer
            color={C.rose}
            width={step === 2 ? 7 : 3}
            opacity={step === 2 ? 1 : 0.4}
            points={[
              [298, 118],
              [348, 118],
            ]}
          />
          {PARTS.map((part, i) => (
            <text
              key={part.name}
              className="viz-text"
              x={part.x}
              y={[172, 82, 172, 224][i]}
              textAnchor={i === 0 ? 'end' : i === 2 ? 'start' : 'middle'}
              dx={i === 0 ? -8 : i === 2 ? 8 : 0}
              style={{ fill: i === step ? C.ink : undefined, fontWeight: i === step ? 600 : 400 }}
            >
              {part.name}
            </text>
          ))}
          <text className="viz-text" x={180} y={122} textAnchor="middle" style={{ fill: C.ink }}>
            {['5 °C', '50 °C', '40 °C', '5 °C'][step]}
          </text>
        </svg>
      )}
    </Stepper>
  )
}
