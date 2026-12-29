import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Guard = 'criteria' | 'roles' | 'schema' | 'budget' | 'verifier' | 'tests'
type Effect = 'wrong' | 'waste' | 'runaway'

const STEPS = ['task', 'plan', 'work', 'handoff', 'merge', 'verify', 'ship']

const GUARDS: { value: Guard; label: string; step: number; overhead: number }[] = [
  { value: 'criteria', label: 'Acceptance criteria in the spec', step: 1, overhead: 0.02 },
  { value: 'roles', label: 'Scoped roles and tools', step: 2, overhead: 0 },
  { value: 'budget', label: 'Step and token budgets', step: 2, overhead: 0 },
  { value: 'schema', label: 'Structured handoffs', step: 3, overhead: 0.05 },
  { value: 'verifier', label: 'Independent verifier', step: 5, overhead: 0.25 },
  { value: 'tests', label: 'Executable checks', step: 5, overhead: 0.1 },
]

const FAILURES: { value: string; label: string; category: string; origin: number; caughtBy: Guard[]; effect: Effect }[] = [
  { value: 'spec', label: 'Vague spec', category: 'specification', origin: 1, caughtBy: ['criteria', 'verifier'], effect: 'wrong' },
  { value: 'role', label: 'Role drift', category: 'specification', origin: 2, caughtBy: ['roles'], effect: 'waste' },
  { value: 'loop', label: 'Loop', category: 'specification', origin: 2, caughtBy: ['budget'], effect: 'runaway' },
  { value: 'lost', label: 'Lost info', category: 'misalignment', origin: 3, caughtBy: ['schema', 'verifier'], effect: 'wrong' },
  { value: 'early', label: 'Early stop', category: 'verification', origin: 4, caughtBy: ['verifier', 'tests'], effect: 'wrong' },
  { value: 'shallow', label: 'Rubber stamp', category: 'verification', origin: 5, caughtBy: ['tests'], effect: 'wrong' },
]

const OUTCOME: Record<Effect, { text: string; cost: number }> = {
  wrong: { text: 'ships a wrong answer', cost: 1 },
  waste: { text: 'correct, duplicated work', cost: 1.8 },
  runaway: { text: 'runs until killed', cost: 10 },
}

const W = 460
const X = (i: number) => 30 + ((W - 60) * i) / (STEPS.length - 1)
const Y = 50

export function FailureViz() {
  const [failureId, setFailure] = useState('spec')
  const [on, setOn] = useState<Record<Guard, boolean>>({
    criteria: false,
    roles: false,
    budget: false,
    schema: false,
    verifier: false,
    tests: false,
  })

  const failure = FAILURES.find((f) => f.value === failureId)!
  const catcher = GUARDS.filter((g) => on[g.value] && failure.caughtBy.includes(g.value) && g.step >= failure.origin).sort(
    (a, b) => a.step - b.step,
  )[0]
  const end = catcher ? catcher.step : STEPS.length - 1
  const overhead = GUARDS.filter((g) => on[g.value]).reduce((s, g) => s + g.overhead, 0)
  const cost = (catcher ? 1 + 0.1 + 0.3 * (catcher.step - failure.origin) : OUTCOME[failure.effect].cost) + overhead
  const outcome = catcher ? `caught at ${STEPS[catcher.step]}` : OUTCOME[failure.effect].text

  return (
    <Figure
      caption="A multi-agent run as seven stages. Pick a failure: the rose mark is where it starts, and the rose line is how far it travels before something notices. Switch on guards (each sits at the stage where it acts). A failure caught early costs a little rework; caught late it costs the rework of every stage in between; never caught, it ships. Costs are invented, relative to a clean run, and include each guard's own overhead."
      controls={
        <>
          <Segmented options={FAILURES} value={failureId} onChange={setFailure} />
          {GUARDS.map((g) => (
            <Toggle key={g.value} label={g.label} checked={on[g.value]} onChange={(v) => setOn({ ...on, [g.value]: v })} />
          ))}
          <Divider />
          <Readout label="\text{category}" value={failure.category} />
          <Readout label="\text{outcome}" value={outcome} color={catcher ? C.aqua : C.rose} />
          <Readout label="\text{cost vs clean run}" value={`${fmt(cost, 2)}×`} color={C.amber} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 190`}>
        <line x1={X(0)} x2={X(STEPS.length - 1)} y1={Y} y2={Y} stroke={C.faint} strokeWidth={2} />
        <line x1={X(failure.origin)} x2={X(end)} y1={Y} y2={Y} stroke={C.rose} strokeWidth={4} strokeLinecap="round" />
        {STEPS.map((step, i) => (
          <g key={step}>
            <circle
              cx={X(i)}
              cy={Y}
              r={9}
              fill="var(--surface)"
              stroke={i >= failure.origin && i <= end ? C.rose : C.faint}
              strokeWidth={2}
            />
            <text className="viz-text" x={X(i)} y={Y - 18} textAnchor="middle">
              {step}
            </text>
          </g>
        ))}
        <circle cx={X(failure.origin)} cy={Y} r={5} fill={C.rose} />
        {catcher ? (
          <path
            d={`M${X(end) - 5},${Y} l4,4 l7,-8`}
            fill="none"
            stroke={C.aqua}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path d={`M${X(end) - 4},${Y - 4} l8,8 m0,-8 l-8,8`} stroke={C.rose} strokeWidth={2.5} strokeLinecap="round" />
        )}
        {range(STEPS.length).map((i) =>
          GUARDS.filter((g) => g.step === i).map((g, k) => (
            <g key={g.value}>
              <rect
                x={X(i) - 30}
                y={Y + 24 + k * 26}
                width={60}
                height={20}
                rx={10}
                fill={on[g.value] ? C.aqua : 'none'}
                fillOpacity={0.18}
                stroke={on[g.value] ? C.aqua : C.faint}
                strokeDasharray={on[g.value] ? undefined : '3 3'}
              />
              <text className="viz-text" x={X(i)} y={Y + 38 + k * 26} textAnchor="middle">
                {g.value}
              </text>
            </g>
          )),
        )}
      </svg>
    </Figure>
  )
}
