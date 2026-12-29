import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'The computing dies',
    text: 'A B200 GPU has two large dies. A die is one piece of silicon full of circuits. The chip factory makes them.',
  },
  {
    title: 'The memory stacks',
    text: 'Eight stacks of fast memory go around the dies. Each stack is a small tower of memory chips. Other companies make these.',
  },
  {
    title: 'The interposer',
    text: 'Dies and memory sit on the interposer, a slab with very fine wires. It lets them exchange data fast. This joining step is called advanced packaging.',
  },
  {
    title: 'The board',
    text: 'The finished package goes on a circuit board with other GPUs. The board goes into a server, and the server into a rack.',
  },
]

const STACKS = [0, 1, 2, 3].flatMap((row) => [
  { x: 96, y: 58 + row * 32 },
  { x: 236, y: 58 + row * 32 },
])

export function ChipPackageViz() {
  return (
    <Stepper steps={STEPS} caption="An AI chip seen from above. This is a sketch and not to scale.">
      {(step) => (
        <svg viewBox="0 0 360 246" role="img" aria-label={STEPS[step].text}>
          {step === 3 && (
            <>
              <rect x={16} y={6} width={328} height={232} rx={8} fill={C.aqua} opacity={0.25} stroke={C.aqua} strokeWidth={2} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path key={i} d={`M28 ${46 + i * 30}H58M302 ${46 + i * 30}H332`} stroke={C.amber} strokeWidth={4} />
              ))}
              <text className="viz-text" x={180} y={229} textAnchor="middle">
                circuit board
              </text>
            </>
          )}
          {step >= 2 && (
            <>
              <rect x={78} y={24} width={204} height={184} rx={4} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
              <path
                d="M124 74H138M124 106H138M124 138H138M124 170H138M222 74H236M222 106H236M222 138H236M222 170H236"
                stroke={C.amber}
                strokeWidth={3}
              />
              <text className="viz-text" x={180} y={42} textAnchor="middle">
                interposer
              </text>
            </>
          )}
          {[0, 1].map((i) => (
            <rect key={i} x={138} y={56 + i * 68} width={84} height={64} rx={2} fill={C.violet} opacity={0.75} />
          ))}
          {[0, 1].map((i) => (
            <text key={i} x={180} y={92 + i * 68} textAnchor="middle" fontSize={12} fontWeight={700} fill="white">
              GPU die
            </text>
          ))}
          {step >= 1 &&
            STACKS.map((s) => <rect key={`${s.x}-${s.y}`} x={s.x} y={s.y} width={28} height={26} rx={2} fill={C.blue} opacity={0.75} />)}
          {step === 1 && (
            <>
              <text className="viz-text" x={86} y={124} textAnchor="end">
                memory
              </text>
              <text className="viz-text" x={274} y={124}>
                memory
              </text>
            </>
          )}
        </svg>
      )}
    </Stepper>
  )
}
