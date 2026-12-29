import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Rack } from './Rack'

const STEPS = [
  { title: 'You press send', text: 'Your phone turns the message into a small packet of data. The phone does almost no work itself.' },
  {
    title: 'Through the air',
    text: 'Radio waves carry the packet to an antenna or to your WiFi box. This is the only wireless part of the trip.',
  },
  { title: 'Through glass', text: 'From there it travels as light through thin glass threads in the ground, called fiber.' },
  {
    title: 'Into the building',
    text: 'The fiber ends in the data center. Machines there read the address on the packet and pass it to a computer that is free.',
  },
  {
    title: 'The work',
    text: 'The computer works out the answer. This is the moment that uses electricity, and that electricity turns into heat.',
  },
  { title: 'Back to you', text: 'The answer takes the same road back. The whole trip often feels instant.' },
]

const GROUND = 160
const ROUTE = [
  [42, 122],
  [118, 60],
  [190, 184],
  [262, 132],
  [318, 98],
  [42, 122],
]
const PATHS = ['', 'M42 122L118 60', `M118 60V184H190`, `M190 184H262V132`, 'M262 132L318 98', 'M318 98L262 132V184H118V60L42 122']

export function TripViz() {
  return (
    <Stepper steps={STEPS} caption="One message on its way to a data center and back. The orange dot is the message.">
      {(step) => (
        <svg viewBox="0 0 360 215" role="img" aria-label={STEPS[step].text}>
          <line x1={0} x2={360} y1={GROUND} y2={GROUND} stroke={C.muted} />
          <rect x={26} y={92} width={32} height={58} rx={6} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
          <path d={`M118 60V${GROUND}M106 ${GROUND}L118 76L130 ${GROUND}`} fill="none" stroke={C.muted} strokeWidth={2} />
          <path d="M104 48Q118 36 132 48M98 40Q118 22 138 40" fill="none" stroke={step === 1 ? C.orange : C.faint} strokeWidth={2} />
          <path d={`M118 ${GROUND}V184H262V${GROUND}`} fill="none" stroke={C.faint} strokeWidth={6} />
          <path d={`M232 ${GROUND}V62H352V${GROUND}`} fill="none" stroke={C.ink} strokeWidth={2} />
          <rect x={250} y={122} width={24} height={20} rx={3} fill={C.aqua} opacity={0.5} />
          <Rack x={302} y={78} width={34} height={76} color={(i) => (step === 4 && i === 1 ? C.rose : C.violet)} />
          {step === 4 && (
            <path d="M311 56Q305 46 311 36T311 18M326 56Q320 46 326 36T326 18" fill="none" stroke={C.rose} strokeWidth={2.5} />
          )}
          {PATHS[step] && <path d={PATHS[step]} fill="none" stroke={C.orange} strokeWidth={2.5} strokeDasharray="5 5" />}
          <circle cx={ROUTE[step][0]} cy={ROUTE[step][1]} r={7} fill={C.orange} stroke="var(--surface)" strokeWidth={2} />
          <text className="viz-text" x={42} y={178} textAnchor="middle">
            phone
          </text>
          <text className="viz-text" x={136} y={78}>
            antenna
          </text>
          <text className="viz-text" x={190} y={206} textAnchor="middle">
            fiber
          </text>
          <text className="viz-text" x={308} y={178} textAnchor="middle">
            data center
          </text>
        </svg>
      )}
    </Stepper>
  )
}
