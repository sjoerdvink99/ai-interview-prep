import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Move = 'careful' | 'race'
const MOVES: Move[] = ['careful', 'race']

const W = 460
const H = 330
const L = 120
const T = 64
const CELL = 160

export function RaceGameViz() {
  const [gain, setGain] = useState(3)
  const [risk, setRisk] = useState(1.5)
  const [verify, setVerify] = useState(0)

  const edge = gain * (1 - verify)
  const payoff = (me: Move, them: Move) =>
    (me === 'race' ? edge : 0) - (them === 'race' ? edge : 0) - risk * ((me === 'race' ? 1 : 0) + (them === 'race' ? 1 : 0))
  const best = (them: Move): Move => (payoff('race', them) > payoff('careful', them) ? 'race' : 'careful')
  const isEq = (a: Move, b: Move) => best(b) === a && best(a) === b
  const eq = MOVES.flatMap((a) => MOVES.filter((b) => isEq(a, b)).map((b) => [a, b] as [Move, Move]))
  const [ea, eb] = eq[0]
  const eqTotal = payoff(ea, eb) + payoff(eb, ea)
  const needed = gain > 0 ? Math.max(0, 1 - risk / gain) : 0
  const dilemma = ea === 'race' && eb === 'race'

  return (
    <Figure
      caption="A stylised race between two developers or two countries. Each chooses to be careful or to race. Racing buys a lead worth g, but a lead is zero-sum: what one gains the other loses. Every racer adds an expected catastrophe cost r that both sides bear. Verification is the chance that racing is detected in time for the other side to respond, which wipes out the lead. Each cell shows the payoffs (row player, column player); the ringed cell is the equilibrium, where neither side gains by changing its move alone. All numbers are illustrative units, not estimates."
      controls={
        <>
          <Formula>{'u_A = g(1-v)\\,(x_A - x_B) - r\\,(x_A + x_B)'}</Formula>
          <Slider
            label="g\ \text{(value of a lead)}"
            value={gain}
            onChange={setGain}
            min={0}
            max={6}
            step={0.1}
            digits={1}
            color={C.amber}
          />
          <Slider
            label="r\ \text{(shared risk per racer)}"
            value={risk}
            onChange={setRisk}
            min={0}
            max={4}
            step={0.1}
            digits={1}
            color={C.rose}
          />
          <Slider
            label="v\ \text{(verification)}"
            value={verify}
            onChange={setVerify}
            min={0}
            max={1}
            step={0.01}
            digits={2}
            color={C.blue}
          />
          <Divider />
          <Readout label="equilibrium" value={`${ea} / ${eb}`} color={dilemma ? C.rose : C.aqua} />
          <Readout label="joint payoff there" value={fmt(eqTotal, 1)} />
          <Readout label="joint payoff if both careful" value="0.0" />
          <Readout
            label="v\ \text{needed to stop the race}"
            value={needed <= 0 ? 'none' : needed >= 1 ? 'perfect (v = 1)' : `> ${fmt(needed, 2)}`}
            color={C.blue}
          />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <text className="viz-word" x={L + CELL} y={20} textAnchor="middle" fill={C.ink}>
          developer B
        </text>
        <text className="viz-word" x={20} y={T + CELL} textAnchor="middle" fill={C.ink} transform={`rotate(-90 20 ${T + CELL})`}>
          developer A
        </text>
        {MOVES.map((m, i) => (
          <g key={m}>
            <text className="viz-text" x={L + CELL * i + CELL / 2} y={T - 12} textAnchor="middle" fill={m === 'race' ? C.rose : C.aqua}>
              {m}
            </text>
            <text className="viz-text" x={L - 10} y={T + CELL * i + CELL / 2 + 4} textAnchor="end" fill={m === 'race' ? C.rose : C.aqua}>
              {m}
            </text>
          </g>
        ))}
        {MOVES.map((a, i) =>
          MOVES.map((b, j) => {
            const x = L + CELL * j
            const y = T + CELL * i
            const pa = payoff(a, b)
            const pb = payoff(b, a)
            const on = isEq(a, b)
            const racers = (a === 'race' ? 1 : 0) + (b === 'race' ? 1 : 0)
            return (
              <g key={`${a}${b}`}>
                <rect
                  x={x + 3}
                  y={y + 3}
                  width={CELL - 6}
                  height={CELL - 6}
                  rx={10}
                  fill={racers ? C.rose : C.aqua}
                  opacity={0.06 + racers * 0.08}
                />
                {on && (
                  <rect
                    x={x + 3}
                    y={y + 3}
                    width={CELL - 6}
                    height={CELL - 6}
                    rx={10}
                    fill="none"
                    stroke={dilemma ? C.rose : C.aqua}
                    strokeWidth={3}
                  />
                )}
                <text className="viz-label" x={x + CELL / 2} y={y + CELL / 2 - 4} textAnchor="middle" fill={C.amber}>
                  {`${fmt(pa, 1)}, ${fmt(pb, 1)}`}
                </text>
                <text className="viz-text" x={x + CELL / 2} y={y + CELL / 2 + 18} textAnchor="middle" fill={C.muted}>
                  {racers === 0
                    ? 'no lead, no added risk'
                    : racers === 1
                      ? `lead ±${fmt(edge, 1)}, risk −${fmt(risk, 1)} each`
                      : `no lead, risk −${fmt(2 * risk, 1)} each`}
                </text>
                {on && (
                  <text className="viz-word" x={x + CELL / 2} y={y + CELL - 16} textAnchor="middle" fill={dilemma ? C.rose : C.aqua}>
                    equilibrium
                  </text>
                )}
              </g>
            )
          }),
        )}
      </svg>
    </Figure>
  )
}
