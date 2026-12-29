import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Disk } from './Disk'

const DATA = [5, 2, 7]
const SUM = DATA.reduce((sum, value) => sum + value, 0)
const LOST = 1
const REST = DATA.filter((_, i) => i !== LOST)

const STEPS = [
  {
    title: 'Split the file',
    text: `Cut a file into three pieces and put each on its own disk. Here the pieces are the numbers ${DATA.join(', ')}.`,
  },
  { title: 'Add parity', text: `Add the three numbers and store the total, ${SUM}, on a fourth disk. That extra piece is the parity.` },
  { title: 'A disk dies', text: 'The second disk breaks. Nobody can read it any more. Its number seems to be gone.' },
  {
    title: 'Work it out',
    text: `Take the total and subtract what is left. ${SUM} − ${REST.join(' − ')} = ${DATA[LOST]}. The lost piece is back, written to a new disk.`,
  },
]

const XS = [50, 137, 223, 310]

export function ParityViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="Parity with small numbers. Real systems use the same idea with cleverer math, so that they can lose several disks at once."
    >
      {(step) => (
        <svg viewBox="0 0 360 172" role="img" aria-label={STEPS[step].text}>
          {[...DATA, SUM].map((value, i) => {
            const parity = i === DATA.length
            if (parity && step === 0) return null
            const dead = step === 2 && i === LOST
            const rebuilt = step === 3 && i === LOST
            return (
              <g key={i}>
                <Disk x={XS[i]} y={24} width={66} height={74} color={parity || rebuilt ? C.aqua : C.violet} dead={dead} />
                {!dead && (
                  <text x={XS[i]} y={78} fontSize={24} fontWeight={700} textAnchor="middle" fill={C.ink}>
                    {value}
                  </text>
                )}
                <text className="viz-text" x={XS[i]} y={118} textAnchor="middle">
                  {parity ? 'parity' : dead ? 'broken' : rebuilt ? 'new disk' : `piece ${i + 1}`}
                </text>
              </g>
            )
          })}
          <text x={180} y={156} fontSize={16} fontWeight={600} textAnchor="middle" fill={C.ink}>
            {step === 1 && `${DATA.join(' + ')} = ${SUM}`}
            {step === 2 && `${DATA[0]} + ? + ${DATA[2]} = ${SUM}`}
            {step === 3 && `${SUM} − ${REST.join(' − ')} = ${DATA[LOST]}`}
          </text>
        </svg>
      )}
    </Stepper>
  )
}
