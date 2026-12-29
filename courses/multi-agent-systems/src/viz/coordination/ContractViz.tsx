import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Agent, Link, Text } from '@core/viz/drawing'

const STEPS = [
  { title: 'Announce', text: 'The manager has a task and tells every agent. The message says what is needed and by when.' },
  { title: 'Bid', text: 'Agents that can do it answer with a price. Here the price is time. The busy agent does not answer.' },
  { title: 'Award', text: 'The manager picks the best bid and gives that agent the task. The other one is free for new work.' },
  { title: 'Report', text: 'The worker sends the result back. If it fails, the manager announces the task again.' },
] as const

const MANAGER = [180, 46] as const
const WORKERS = [
  { x: 60, name: 'coder A', bid: '6 min' },
  { x: 180, name: 'coder B', bid: '3 min' },
  { x: 300, name: 'busy', bid: undefined },
] as const

export function ContractViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="One round of the contract net. The manager never has to know in advance who is free or who is good at what."
    >
      {(step) => (
        <svg viewBox="0 0 360 212" role="img" aria-label={STEPS[step].text}>
          <Agent x={MANAGER[0]} y={MANAGER[1]} color={C.violet} size={16} />
          <Text x={MANAGER[0] + 26} y={MANAGER[1] + 4} anchor="start" color={C.ink} bold>
            manager
          </Text>
          {WORKERS.map(({ x, name, bid }, i) => {
            const chosen = i === 1
            const top = [MANAGER[0] + (i - 1) * 14, 68] as const
            const bottom = [x, 138] as const
            const middle = [(top[0] + bottom[0]) / 2, (top[1] + bottom[1]) / 2] as const
            return (
              <g key={name}>
                {step === 0 && <Link from={top} to={bottom} color={C.violet} dashed />}
                {step === 1 && bid && <Link from={bottom} to={top} color={C.aqua} />}
                {step === 2 && chosen && <Link from={top} to={bottom} color={C.violet} width={3} />}
                {step === 3 && chosen && <Link from={bottom} to={top} color={C.aqua} width={3} />}
                {step === 1 && bid && (
                  <g>
                    <rect x={middle[0] - 24} y={middle[1] - 11} width={48} height={20} rx={6} fill="var(--surface)" stroke={C.aqua} />
                    <Text x={middle[0]} y={middle[1] + 4} color={C.ink} bold>
                      {bid}
                    </Text>
                  </g>
                )}
                <Agent x={x} y={164} color={i === 2 ? C.muted : C.aqua} faded={step >= 2 && !chosen} />
                <Text x={x} y={200} color={step >= 2 && chosen ? C.ink : C.muted} bold={step >= 2 && chosen}>
                  {name}
                </Text>
              </g>
            )
          })}
          {step === 3 && (
            <Text x={194} y={112} anchor="start" color={C.ink} bold>
              result
            </Text>
          )}
        </svg>
      )}
    </Stepper>
  )
}
