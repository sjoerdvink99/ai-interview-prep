import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const MAX_STEPS = 100

export function ReliabilityViz() {
  const [p, setP] = useState(0.98)
  const [steps, setSteps] = useState(30)
  const [verify, setVerify] = useState(false)
  const [detect, setDetect] = useState(0.8)
  const [k, setK] = useState(5)

  const q = verify ? p + (1 - p) * detect * p : p
  const curve = (rate: number) => range(MAX_STEPS).map((i) => [i + 1, rate ** (i + 1)] as [number, number])
  const run = q ** steps
  const passAt = 1 - (1 - run) ** k
  const passHat = run ** k

  return (
    <Figure
      caption="If every step of a task succeeds with probability p, independently, a run of n steps succeeds with probability pⁿ, which falls off a cliff as tasks get longer. Turn on verification: after each step a check catches a failure with probability d and the step is retried once. The per-step rate rises and the whole curve lifts. The readouts compare two ways to score k runs: pass@k (any run succeeds) and pass^k (every run succeeds)."
      controls={
        <>
          <Formula>{'P(\\text{run}) = p^{\\,n}'}</Formula>
          <Slider label="p \text{ (per step)}" value={p} onChange={setP} min={0.9} max={0.999} step={0.001} digits={3} color={C.blue} />
          <Slider label="n \text{ (steps)}" value={steps} onChange={setSteps} min={1} max={MAX_STEPS} step={1} digits={0} />
          <Toggle label="Verify each step and retry once" checked={verify} onChange={setVerify} />
          {verify && (
            <Slider
              label="d \text{ (check catches a failure)}"
              value={detect}
              onChange={setDetect}
              min={0}
              max={1}
              step={0.05}
              digits={2}
              color={C.aqua}
            />
          )}
          <Slider label="k \text{ (runs)}" value={k} onChange={setK} min={1} max={10} step={1} digits={0} />
          <Divider />
          <Readout label="\text{effective } p" value={fmt(q, 4)} color={verify ? C.aqua : C.blue} />
          <Readout label="P(\text{run})" value={fmt(run, 3)} />
          <Readout label="\text{pass@}k" value={fmt(passAt, 3)} />
          <Readout label="\text{pass}^k" value={fmt(passHat, 3)} color={C.rose} />
        </>
      }
    >
      <Plane x={[-8, 104]} y={[-0.12, 1.08]} width={460} height={300} grid={false} axes={false}>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <Segment from={[1, v]} to={[MAX_STEPS, v]} color={C.faint} />
            <Label at={[-1, v]} dy={4} anchor="end" color={C.muted} plain>
              {String(v)}
            </Label>
          </g>
        ))}
        {[1, 25, 50, 75, 100].map((s) => (
          <Label key={s} at={[s, 0]} dy={18} color={C.muted} plain>
            {String(s)}
          </Label>
        ))}
        <Label at={[50, -0.12]} dy={10} color={C.muted} plain>
          steps n
        </Label>
        <Path points={curve(p)} color={C.blue} width={verify ? 2 : 3} dashed={verify} />
        {verify && <Path points={curve(q)} color={C.aqua} width={3} />}
        <Segment from={[steps, 0]} to={[steps, 1]} color={C.muted} />
        <Dot at={[steps, run]} color={verify ? C.aqua : C.blue} r={6} />
      </Plane>
    </Figure>
  )
}
