import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  { title: 'Train', text: 'Thousands of GPUs work on one model together. Violet is work that is done.' },
  { title: 'Save', text: 'The job writes a copy of the model to storage. That copy is a checkpoint.' },
  { title: 'A part fails', text: 'The job goes on after the save. Then one GPU stops, and everything stops with it.' },
  { title: 'Go back', text: 'The broken part is replaced and the job loads the last checkpoint. The rose piece of work is lost.' },
  { title: 'Do it again', text: 'The job redoes the lost piece and carries on. Only the time since the last save was wasted.' },
]

const Flag = ({ x }: { x: number }) => (
  <g>
    <path d={`M${x} 118V52`} stroke={C.ink} strokeWidth={2.5} />
    <path d={`M${x} 52L${x + 26} 61L${x} 70Z`} fill={C.aqua} />
  </g>
)

export function CheckpointViz() {
  return (
    <Stepper steps={STEPS} caption="A training job that saves its work, like a game with save points. Time runs from left to right.">
      {(step) => (
        <svg viewBox="0 0 360 160" role="img" aria-label={STEPS[step].text}>
          <rect x={10} y={84} width={340} height={34} rx={4} fill={C.faint} opacity={0.4} />
          <rect x={10} y={84} width={150} height={34} rx={4} fill={C.violet} opacity={0.75} />
          {step >= 1 && <Flag x={160} />}
          {step === 2 && <rect x={164} y={84} width={80} height={34} fill={C.violet} opacity={0.75} />}
          {step >= 3 && <rect x={164} y={84} width={80} height={34} fill={C.rose} opacity={0.35} />}
          {(step === 2 || step === 3) && <path d="M236 88L252 114M252 88L236 114" stroke={C.rose} strokeWidth={5} strokeLinecap="round" />}
          {step === 3 && <path d="M244 78C232 34 198 28 180 44M190 34L178 46L194 50" fill="none" stroke={C.rose} strokeWidth={2.5} />}
          {step === 4 && (
            <>
              <rect x={248} y={84} width={80} height={34} fill={C.violet} opacity={0.75} />
              <Flag x={328} />
            </>
          )}
          {step >= 1 && (
            <text className="viz-text" x={160} y={42} textAnchor="middle">
              save
            </text>
          )}
          <text className="viz-text" x={85} y={138} textAnchor="middle">
            kept
          </text>
          {step === 2 && (
            <text className="viz-text" x={244} y={138} textAnchor="middle">
              failure
            </text>
          )}
          {step >= 3 && (
            <text className="viz-text" x={204} y={138} textAnchor="middle">
              lost
            </text>
          )}
          {step === 4 && (
            <text className="viz-text" x={288} y={138} textAnchor="middle">
              done again
            </text>
          )}
        </svg>
      )}
    </Stepper>
  )
}
