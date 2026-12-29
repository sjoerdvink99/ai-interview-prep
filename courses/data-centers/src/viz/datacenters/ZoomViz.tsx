import type { ReactNode } from 'react'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Rack } from '../basics/Rack'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)

const STEPS = [
  {
    title: 'One GPU, 0.7 kW',
    text: 'The chip that does the AI math, with its memory beside it. It is as big as a hand and draws a third of a kettle.',
  },
  {
    title: 'A server, about 10 kW',
    text: 'A metal box with eight GPUs. It also holds normal processors, memory and fans. It draws as much as five kettles.',
  },
  {
    title: 'A rack, about 41 kW',
    text: 'A steel cabinet about two meters tall, here with four of those servers. That is twenty kettles in one cabinet.',
  },
  { title: 'A hall, about 16 MW', text: 'A large room with hundreds of racks in rows. It draws as much as about 13,000 US homes.' },
  {
    title: 'A building, about 64 MW',
    text: 'Four halls in violet, with rooms for power in amber and rooms for cooling in blue. It draws as much as about 53,000 homes.',
  },
  {
    title: 'A campus, 200 MW or more',
    text: 'Several buildings on one site, with their own connection to the high-voltage grid. It draws as much as a city.',
  },
]

const Marker = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }) => (
  <rect x={x} y={y} width={width} height={height} rx={3} fill="none" stroke={C.orange} strokeWidth={3} />
)

function FloorPlan({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect width={260} height={150} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2 / scale} />
      <rect x={6} y={6} width={50} height={138} fill={C.amber} opacity={0.5} />
      <rect x={204} y={6} width={50} height={138} fill={C.blue} opacity={0.5} />
      {range(4).map((i) => (
        <rect key={i} x={62 + (i % 2) * 70} y={6 + Math.floor(i / 2) * 71} width={66} height={67} fill={C.violet} opacity={0.5} />
      ))}
    </g>
  )
}

const SCENES: ReactNode[] = [
  <g key="gpu">
    <rect x={110} y={34} width={140} height={140} rx={8} fill={C.aqua} opacity={0.25} stroke={C.muted} />
    <rect x={152} y={60} width={56} height={88} rx={3} fill={C.violet} />
    {range(6).map((i) => (
      <rect key={i} x={i % 2 ? 214 : 120} y={60 + Math.floor(i / 2) * 31} width={26} height={26} rx={2} fill={C.ink} opacity={0.55} />
    ))}
    <text className="viz-text" x={180} y={196} textAnchor="middle">
      chip in the middle, memory on both sides
    </text>
  </g>,
  <g key="server">
    <rect x={40} y={40} width={280} height={130} rx={6} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
    {range(8).map((i) => (
      <rect key={i} x={56 + (i % 4) * 46} y={54 + Math.floor(i / 4) * 54} width={36} height={44} rx={3} fill={C.violet} opacity={0.7} />
    ))}
    {range(3).map((i) => (
      <g key={i} fill="none" stroke={C.muted} strokeWidth={2}>
        <circle cx={278} cy={64 + i * 40} r={16} />
        <path d={`M266 ${64 + i * 40}H290M278 ${52 + i * 40}V${76 + i * 40}`} />
      </g>
    ))}
    <Marker x={52} y={50} width={44} height={52} />
    <text className="viz-text" x={144} y={196} textAnchor="middle">
      eight GPUs
    </text>
    <text className="viz-text" x={278} y={196} textAnchor="middle">
      fans
    </text>
  </g>,
  <g key="rack">
    <Rack x={140} y={12} width={80} height={166} slots={4} />
    <Marker x={140} y={12} width={80} height={43} />
    <circle cx={262} cy={52} r={9} fill={C.muted} />
    <path d="M262 62V120M244 82H280M262 120L250 176M262 120L274 176" stroke={C.muted} strokeWidth={6} strokeLinecap="round" fill="none" />
    <text className="viz-text" x={180} y={196} textAnchor="middle">
      four servers in a rack
    </text>
  </g>,
  <g key="hall">
    <rect x={20} y={20} width={320} height={156} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
    {range(6 * 24).map((i) => (
      <rect key={i} x={36 + (i % 24) * 12} y={30 + Math.floor(i / 24) * 23} width={10} height={14} fill={C.violet} opacity={0.65} />
    ))}
    <Marker x={33} y={27} width={16} height={20} />
    <text className="viz-text" x={180} y={196} textAnchor="middle">
      rows of racks, seen from above
    </text>
  </g>,
  <g key="building">
    <FloorPlan x={50} y={22} scale={1} />
    <Marker x={110} y={26} width={70} height={71} />
    <text className="viz-text" x={81} y={196} textAnchor="middle">
      power
    </text>
    <text className="viz-text" x={180} y={196} textAnchor="middle">
      halls
    </text>
    <text className="viz-text" x={279} y={196} textAnchor="middle">
      cooling
    </text>
  </g>,
  <g key="campus">
    {range(4).map((i) => (
      <FloorPlan key={i} x={96 + (i % 2) * 128} y={22 + Math.floor(i / 2) * 82} scale={0.44} />
    ))}
    <Marker x={93} y={19} width={121} height={72} />
    <path
      d="M30 24V150M16 40H44M20 56H40M30 150L18 176M30 150L42 176M30 40L62 110H96M62 110V136H96"
      fill="none"
      stroke={C.amber}
      strokeWidth={2.5}
    />
    <text className="viz-text" x={40} y={196} textAnchor="middle">
      grid line
    </text>
    <text className="viz-text" x={216} y={196} textAnchor="middle">
      four buildings
    </text>
  </g>,
]

export function ZoomViz() {
  return (
    <Stepper steps={STEPS} caption="Each drawing holds many copies of the one before it. The orange frame marks one copy.">
      {(step) => (
        <svg viewBox="0 0 360 204" role="img" aria-label={`${STEPS[step].title}. ${STEPS[step].text}`}>
          {SCENES[step]}
        </svg>
      )}
    </Stepper>
  )
}
