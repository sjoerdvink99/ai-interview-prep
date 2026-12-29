import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'Touch',
    text: 'The hot chip touches a metal block, and the heat spreads through the metal. This is conduction. It works over short distances.',
  },
  {
    title: 'Flow',
    text: 'Cold air blows past the metal, warms up and carries the heat away. This is convection. Water does the same job in a pipe.',
  },
  {
    title: 'Glow',
    text: 'Warm things also send out heat as invisible light. This is radiation. You feel it from the sun. Inside a data center it plays a small part.',
  },
]

const FINS = [120, 144, 168, 192, 216, 240]

export function HeatMovesViz() {
  return (
    <Stepper steps={STEPS} caption="Three ways for heat to leave a chip. The metal block with fins is called a heat sink.">
      {(step) => (
        <svg viewBox="0 0 360 210" role="img" aria-label={STEPS[step].text}>
          {FINS.map((x) => (
            <rect key={x} x={x} y={66} width={8} height={70} fill={C.muted} opacity={0.6} />
          ))}
          <rect x={112} y={136} width={144} height={16} fill={C.muted} opacity={0.8} />
          <rect x={148} y={154} width={72} height={14} rx={2} fill={C.rose} />
          <rect x={90} y={170} width={188} height={8} fill={C.aqua} opacity={0.4} />
          <text className="viz-text" x={184} y={198} textAnchor="middle">
            chip on a board
          </text>
          {step === 0 &&
            [160, 184, 208].map((x) => (
              <path key={x} d={`M${x} 150V84M${x - 5} 92L${x} 82L${x + 5} 92`} fill="none" stroke={C.rose} strokeWidth={3} />
            ))}
          {step === 1 &&
            [78, 100, 122].map((y) => (
              <g key={y} fill="none" strokeWidth={3}>
                <path d={`M20 ${y}H106M98 ${y - 5}L108 ${y}L98 ${y + 5}`} stroke={C.blue} />
                <path d={`M260 ${y}H340M332 ${y - 5}L342 ${y}L332 ${y + 5}`} stroke={C.rose} />
              </g>
            ))}
          {step === 1 && (
            <>
              <text className="viz-text" x={20} y={60}>
                cold air in
              </text>
              <text className="viz-text" x={342} y={60} textAnchor="end">
                warm air out
              </text>
            </>
          )}
          {step === 2 &&
            [
              [112, 60, -45],
              [184, 54, 0],
              [256, 60, 45],
            ].map(([x, y, turn]) => (
              <path
                key={x}
                d="M0 0q-7 -6 0 -12t0 -12t0 -12"
                transform={`translate(${x} ${y}) rotate(${turn})`}
                fill="none"
                stroke={C.rose}
                strokeWidth={3}
              />
            ))}
        </svg>
      )}
    </Stepper>
  )
}
