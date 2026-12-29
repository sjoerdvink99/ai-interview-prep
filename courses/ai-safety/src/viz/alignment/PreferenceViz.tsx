import { useMemo, useState } from 'react'
import { fmt, linspace, type Vec } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const X: [number, number] = [-3, 3]
const XS = linspace(X[0], X[1], 121)
const MAX_N = 201

const LOG_FACT = (() => {
  const f = [0]
  for (let i = 1; i <= MAX_N; i++) f.push(f[i - 1] + Math.log(i))
  return f
})()

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))

const majority = (p: number, n: number) => {
  const q = Math.min(1 - 1e-12, Math.max(1e-12, p))
  let total = 0
  for (let k = Math.floor(n / 2) + 1; k <= n; k++) {
    total += Math.exp(LOG_FACT[n] - LOG_FACT[k] - LOG_FACT[n - k] + k * Math.log(q) + (n - k) * Math.log(1 - q))
  }
  return total
}

export function PreferenceViz() {
  const [delta, setDelta] = useState(0.5)
  const [beta, setBeta] = useState(1)
  const [bias, setBias] = useState(0)
  const [n, setN] = useState(15)

  const pOne = (dr: number) => sigmoid(beta * dr + bias)
  const one = useMemo(() => XS.map((x) => [x, sigmoid(beta * x + bias)] as Vec), [beta, bias])
  const many = useMemo(() => XS.map((x) => [x, majority(sigmoid(beta * x + bias), n)] as Vec), [beta, bias, n])
  const p = pOne(delta)
  const m = majority(p, n)
  const flip = -bias / beta
  const correct = delta === 0 ? null : delta > 0 ? m : 1 - m
  const lo = Math.max(X[0], Math.min(0, flip))
  const hi = Math.min(X[1], Math.max(0, flip))

  return (
    <Figure
      caption="Answer A has true quality r_A, answer B has r_B; across is the difference. Blue: the Bradley–Terry chance that one labeller prefers A. Amber: the chance that the majority of n labellers prefers A, which is what a reward model trained on many comparisons ends up learning. Random noise (low β) averages away as n grows. A systematic bias, such as preferring the longer or more flattering answer, does not: in the rose band, more labels make the majority more confidently wrong. Numbers are illustrative."
      controls={
        <>
          <Formula>{'P(A \\succ B) = \\sigma\\big(\\beta\\,(r_A - r_B) + b\\big)'}</Formula>
          <Slider
            label="r_A - r_B\ \text{(true quality gap)}"
            value={delta}
            onChange={setDelta}
            min={X[0]}
            max={X[1]}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Slider
            label="\beta\ \text{(labeller consistency)}"
            value={beta}
            onChange={setBeta}
            min={0.25}
            max={4}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Slider
            label="b\ \text{(bias towards A)}"
            value={bias}
            onChange={setBias}
            min={-1.5}
            max={1.5}
            step={0.05}
            digits={2}
            color={C.rose}
          />
          <Slider
            label="n\ \text{(labellers per pair)}"
            value={n}
            onChange={setN}
            min={1}
            max={MAX_N}
            step={2}
            digits={0}
            color={C.amber}
          />
          <Divider />
          <Readout label="better answer" value={delta > 0 ? 'A' : delta < 0 ? 'B' : 'tie'} color={C.violet} />
          <Readout label="P(\text{one labeller picks A})" value={fmt(p, 2)} color={C.blue} />
          <Readout label="P(\text{majority picks A})" value={fmt(m, 3)} color={C.amber} />
          <Readout
            label="P(\text{majority is right})"
            value={correct === null ? 'no right answer' : fmt(correct, 3)}
            color={correct === null ? C.muted : correct >= 0.5 ? C.aqua : C.rose}
          />
          <Readout label="flip point" value={Math.abs(flip) < 1e-9 ? '0 (no bias)' : fmt(flip, 2)} color={C.rose} />
        </>
      }
    >
      <Plane x={X} y={[-0.1, 1.08]} width={460} height={320} grid={false} axes={false}>
        {hi - lo > 1e-6 && (
          <Path
            points={[
              [lo, 0],
              [hi, 0],
              [hi, 1],
              [lo, 1],
            ]}
            color="none"
            width={0}
            fill={C.rose}
            fillOpacity={0.12}
            closed
          />
        )}
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <Segment from={[X[0], v]} to={[X[1], v]} color={C.faint} width={v === 0.5 ? 1.25 : 0.75} dashed={v !== 0} />
            <Label at={[X[0], v]} dy={-4} anchor="start" color={C.muted} plain>
              {`${v}`}
            </Label>
          </g>
        ))}
        <Segment from={[0, 0]} to={[0, 1]} color={C.faint} width={1} />
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
          <Label key={k} at={[k, -0.1]} dy={-2} anchor={k === X[0] ? 'start' : k === X[1] ? 'end' : 'middle'} color={C.muted} plain>
            {k === -3 ? 'B better' : k === 3 ? 'A better' : `${k}`}
          </Label>
        ))}
        <Path points={one} color={C.blue} width={2.5} />
        <Path points={many} color={C.amber} width={3} />
        <Segment from={[delta, 0]} to={[delta, 1]} color={C.violet} width={1.5} />
        <Dot at={[delta, p]} color={C.blue} r={5.5} />
        <Dot at={[delta, m]} color={C.amber} r={6.5} />
        <Label at={[X[1], 1.08]} dy={14} anchor="end" color={C.muted} plain>
          {`blue: one labeller · amber: majority of ${n}`}
        </Label>
      </Plane>
    </Figure>
  )
}
