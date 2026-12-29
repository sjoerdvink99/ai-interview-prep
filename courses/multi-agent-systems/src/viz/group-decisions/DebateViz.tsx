import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Agent, Link, Text } from '@core/viz/drawing'

const STEPS = [
  { title: 'Everyone answers alone', text: 'Three agents get the same question. Nobody sees the others yet, so their mistakes differ.' },
  { title: 'Everyone reads the others', text: 'Each agent receives the answers and the reasons of the other two.' },
  {
    title: 'Everyone answers again',
    text: 'The agent that wrote 18 sees a step it missed and changes its answer. The others keep theirs.',
  },
  { title: 'The team decides', text: 'The final answer is the one that most agents give. Here all three agree on 24.' },
] as const

const SPOTS = [
  [60, 60],
  [300, 60],
  [180, 168],
] as const
const FIRST = ['24', '18', '24'] as const

export function DebateViz() {
  return (
    <Stepper steps={STEPS} caption="One round of debate on an invented question whose right answer is 24.">
      {(step) => (
        <svg viewBox="0 0 360 224" role="img" aria-label={STEPS[step].text}>
          {step === 1 &&
            SPOTS.flatMap((from, i) =>
              SPOTS.map((to, j) => {
                if (i === j) return null
                const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
                const length = Math.hypot(dx, dy)
                const [ux, uy] = [dx / length, dy / length]
                const start = [from[0] + ux * 34 - uy * 6, from[1] + uy * 34 + ux * 6] as const
                const end = [to[0] - ux * 34 - uy * 6, to[1] - uy * 34 + ux * 6] as const
                return <Link key={`${i}${j}`} from={start} to={end} color={C.violet} />
              }),
            )}
          {SPOTS.map(([x, y], i) => {
            const answer = step >= 2 ? '24' : FIRST[i]
            const right = answer === '24'
            const left = i === 1
            return (
              <g key={i}>
                <Agent x={x} y={y} />
                <rect
                  x={left ? x - 60 : x + 22}
                  y={y - 40}
                  width={38}
                  height={26}
                  rx={7}
                  fill={right ? C.aqua : C.rose}
                  fillOpacity={0.25}
                  stroke={step === 2 && i === 1 ? C.ink : 'none'}
                  strokeWidth={2}
                />
                <Text x={left ? x - 41 : x + 41} y={y - 22} color={C.ink} bold>
                  {answer}
                </Text>
                <Text x={x} y={y + 32}>
                  agent {i + 1}
                </Text>
              </g>
            )
          })}
          {step === 3 && (
            <g>
              <rect x={130} y={82} width={100} height={34} rx={9} fill={C.aqua} />
              <Text x={180} y={104} color="var(--surface)" bold>
                answer 24
              </Text>
            </g>
          )}
        </svg>
      )}
    </Stepper>
  )
}
