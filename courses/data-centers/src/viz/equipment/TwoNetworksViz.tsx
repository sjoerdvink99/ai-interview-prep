import { range } from '@core/lib/math'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Disk } from './Disk'

const STEPS = [
  {
    title: 'Load the data',
    text: 'Training data comes from storage over the front network. This is the ordinary network that every server has.',
  },
  { title: 'Compute', text: 'Each GPU works on its own part of the data. Both networks are almost silent.' },
  {
    title: 'Compare results',
    text: 'Now all GPUs swap what they learned over the back network. Nobody can go on until the last one has finished.',
  },
  {
    title: 'Repeat, then save',
    text: 'Steps 2 and 3 repeat many thousands of times. Now and then the model is saved to storage over the front network.',
  },
]

const SERVERS = [96, 264]
const GPUS = range(8)

export function TwoNetworksViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="Two AI servers with eight GPUs each. The front network is blue and the back network is orange. Each GPU has its own cable to the back network."
    >
      {(step) => {
        const front = step === 0 || step === 3
        const back = step === 2
        const busy = step === 1
        return (
          <svg viewBox="0 0 360 262" role="img" aria-label={STEPS[step].text}>
            <g opacity={front ? 1 : 0.3}>
              <path d="M66 32H132" stroke={C.blue} strokeWidth={front ? 5 : 2} />
              {SERVERS.map((x) => (
                <line key={x} x1={180} x2={x} y1={44} y2={92} stroke={C.blue} strokeWidth={front ? 5 : 2} />
              ))}
              <rect x={128} y={20} width={104} height={26} rx={4} fill={C.blue} />
              <text x={180} y={37} fontSize={12} fontWeight={600} textAnchor="middle" fill="var(--surface)">
                front network
              </text>
              <Disk x={42} y={14} width={44} height={36} color={C.aqua} />
              <text className="viz-text" x={42} y={66} textAnchor="middle">
                storage
              </text>
            </g>
            <g opacity={back ? 1 : 0.3}>
              {SERVERS.map((x) =>
                GPUS.map((i) => (
                  <line
                    key={`${x}-${i}`}
                    x1={x - 63 + i * 18}
                    x2={180 + (x - 180) * 0.5 + (i - 3.5) * 9}
                    y1={156}
                    y2={218}
                    stroke={C.orange}
                    strokeWidth={back ? 2.5 : 1}
                  />
                )),
              )}
              <rect x={70} y={216} width={220} height={28} rx={4} fill={C.orange} />
              <text x={180} y={234} fontSize={12} fontWeight={600} textAnchor="middle" fill="var(--surface)">
                back network
              </text>
            </g>
            {SERVERS.map((x, server) => (
              <g key={x}>
                <rect x={x - 76} y={92} width={152} height={66} rx={5} fill="var(--surface-2)" stroke={C.ink} strokeWidth={1.5} />
                <text className="viz-text" x={x} y={110} textAnchor="middle">
                  server {server + 1}
                </text>
                {GPUS.map((i) => (
                  <rect key={i} x={x - 70 + i * 18} y={124} width={14} height={24} rx={2} fill={C.violet} opacity={busy ? 1 : 0.45} />
                ))}
              </g>
            ))}
          </svg>
        )
      }}
    </Stepper>
  )
}
