import { range } from '@core/lib/math'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'Drives',
    text: 'The front holds the drives. They sit here so that a technician can pull one out while the server keeps running.',
  },
  { title: 'Fans', text: 'A row of fans pulls cold air in at the front and pushes it over everything behind it.' },
  {
    title: 'Processors and memory',
    text: 'The processors run the programs. The thin sticks beside them are memory, which holds what they work on right now.',
  },
  {
    title: 'GPUs',
    text: 'Some servers also carry GPUs, chips that do thousands of small sums at once. In an AI server they use most of the power.',
  },
  { title: 'Network card', text: 'The network card joins the server to all the others. Its cables leave at the back.' },
  {
    title: 'Power supplies',
    text: 'Two or more power supplies turn AC from the building into DC for the chips. If one breaks, the others take over.',
  },
]

const TOP = 34
const BOTTOM = 194
const faded = (active: boolean) => (active ? 1 : 0.28)

export function ServerViz() {
  return (
    <Stepper steps={STEPS} caption="A server with the lid off, seen from above. Cold air enters on the left and leaves warm on the right.">
      {(step) => (
        <svg viewBox="0 0 360 224" role="img" aria-label={`A server from above. ${STEPS[step].title} are highlighted. ${STEPS[step].text}`}>
          <text className="viz-text" x={34} y={20}>
            front
          </text>
          <text className="viz-text" x={326} y={20} textAnchor="end">
            back
          </text>
          <rect x={34} y={TOP} width={292} height={BOTTOM - TOP} rx={6} fill="var(--surface-2)" stroke={C.muted} strokeWidth={1.5} />
          {[64, 114, 164].map((y) => (
            <g key={y} fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <path d={`M6 ${y}H26m-6 -5l6 5l-6 5`} stroke={C.blue} />
              <path d={`M334 ${y}H354m-6 -5l6 5l-6 5`} stroke={C.rose} />
            </g>
          ))}
          <g opacity={faded(step === 0)}>
            {range(8).map((i) => (
              <rect key={i} x={40} y={40 + i * 19} width={30} height={15} rx={2} fill={C.aqua} />
            ))}
          </g>
          <g opacity={faded(step === 1)}>
            {range(5).map((i) => (
              <g key={i} transform={`translate(91 ${54 + i * 30})`}>
                <circle r={13} fill="none" stroke={C.blue} strokeWidth={2.5} />
                <path d="M0 0C4 -12 12 -6 0 0C12 4 6 12 0 0C-4 12 -12 6 0 0C-12 -4 -6 -12 0 0Z" fill={C.blue} />
              </g>
            ))}
          </g>
          <g opacity={faded(step === 2)}>
            {[70, 158].map((y) => (
              <g key={y}>
                <rect x={136} y={y - 16} width={32} height={32} rx={3} fill={C.violet} />
                {[116, 122, 128, 173, 179, 185].map((x) => (
                  <rect key={x} x={x} y={y - 26} width={3} height={52} fill={C.violet} />
                ))}
              </g>
            ))}
          </g>
          <g opacity={faded(step === 3)}>
            {range(4).map((i) => (
              <g key={i}>
                <rect x={202} y={42 + i * 37} width={56} height={30} rx={3} fill={C.violet} />
                <rect x={220} y={48 + i * 37} width={20} height={18} rx={2} fill="var(--surface)" opacity={0.7} />
              </g>
            ))}
          </g>
          <g opacity={faded(step === 4)}>
            <rect x={272} y={44} width={48} height={44} rx={3} fill={C.orange} />
            {range(3).map((i) => (
              <rect key={i} x={308} y={49 + i * 13} width={12} height={8} fill="var(--surface)" />
            ))}
          </g>
          <g opacity={faded(step === 5)}>
            {[104, 148].map((y) => (
              <g key={y}>
                <rect x={272} y={y} width={48} height={38} rx={3} fill={C.amber} />
                <path d={`M298 ${y + 7}l-9 14h7l-3 11l10 -15h-7z`} fill="var(--surface)" />
              </g>
            ))}
          </g>
          <text className="viz-text" x={180} y={216} textAnchor="middle">
            {STEPS[step].title.toLowerCase().replace('gpus', 'GPUs')}
          </text>
        </svg>
      )}
    </Stepper>
  )
}
