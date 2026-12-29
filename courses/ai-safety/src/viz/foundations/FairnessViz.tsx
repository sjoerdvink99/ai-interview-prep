import { useState } from 'react'
import { linspace, type Vec } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Label, Path, Plane, Segment } from '@core/viz/Plane'

type Mode = 'one threshold' | 'equal selection'

const X: [number, number] = [-4, 4]
const SCALE = 2.2
const BASE = { A: 1.2, B: 0 }
const XS = linspace(X[0], X[1], 121)

const erf = (x: number) => {
  const s = Math.sign(x)
  const a = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * a)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)
  return s * y
}
const cdf = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2))
const pdf = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)

const stats = (base: number, t: number, d: number) => {
  const tpr = 1 - cdf(t - d / 2)
  const fpr = 1 - cdf(t + d / 2)
  const sel = base * tpr + (1 - base) * fpr
  return { tpr, fpr, sel, ppv: sel > 0 ? (base * tpr) / sel : 0 }
}

const solve = (target: number, base: number, d: number) => {
  let [lo, hi] = [-8, 8]
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (stats(base, mid, d).sel > target) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

const pct = (v: number) => `${Math.round(v * 100)}%`
const close = (a: number, b: number) => Math.abs(a - b) < 0.015

function Group({ y0, base, t, d, name }: { y0: number; base: number; t: number; d: number; name: string }) {
  const curve = (w: number, mu: number, xs: number[]): Vec[] => xs.map((x) => [x, y0 + SCALE * w * pdf(x - mu)])
  const area = (w: number, mu: number, from: number): Vec[] => {
    const xs = [from, ...XS.filter((x) => x > from)]
    return [[from, y0], ...curve(w, mu, xs), [X[1], y0]]
  }
  const tc = Math.max(X[0], Math.min(X[1], t))
  return (
    <>
      <Path points={area(1 - base, -d / 2, X[0])} color={C.muted} width={1.5} fill={C.muted} fillOpacity={0.12} closed />
      <Path points={area(base, d / 2, X[0])} color={C.blue} width={1.5} fill={C.blue} fillOpacity={0.12} closed />
      <Path points={area(1 - base, -d / 2, tc)} color="none" width={0} fill={C.muted} fillOpacity={0.35} closed />
      <Path points={area(base, d / 2, tc)} color="none" width={0} fill={C.blue} fillOpacity={0.45} closed />
      <Segment from={[X[0], y0]} to={[X[1], y0]} color={C.faint} width={1} dashed={false} />
      <Segment from={[tc, y0]} to={[tc, y0 + 1.05]} color={C.amber} width={2.5} dashed={false} />
      <Label at={[X[0] + 0.05, y0 + 1.02]} anchor="start" color={C.ink} plain>
        {`${name}: ${pct(base)} qualified`}
      </Label>
      <Label at={[tc, y0 + 0.92]} dy={0} anchor={tc > 2.5 ? 'end' : 'start'} color={C.amber} plain>
        {tc > 2.5 ? 'threshold\u00a0' : '\u00a0threshold'}
      </Label>
    </>
  )
}

export function FairnessViz() {
  const [baseA, setBaseA] = useState(0.5)
  const [baseB, setBaseB] = useState(0.25)
  const [t, setT] = useState(0)
  const [d, setD] = useState(2)
  const [mode, setMode] = useState<Mode>('one threshold')

  const a = stats(baseA, t, d)
  const tB = mode === 'one threshold' ? t : solve(a.sel, baseB, d)
  const b = stats(baseB, tB, d)
  const sameErrors = close(a.tpr, b.tpr) && close(a.fpr, b.fpr)
  const sameSelection = close(a.sel, b.sel)

  return (
    <Figure
      caption="A hiring screen scores applicants from two groups. Blue humps are applicants who would do the job well, grey humps those who would not; the area of each hump is that group's share. The score is equally informative in both groups: only the base rates differ. Everyone right of the amber threshold is selected (darker shading). With one threshold, error rates match across groups but selection rates do not. Force equal selection rates and the error rates split apart. Unless base rates are equal or the score is useless, you cannot have both."
      controls={
        <>
          <Formula>{'\\text{selection rate} = \\pi \\cdot \\text{TPR} + (1-\\pi) \\cdot \\text{FPR}'}</Formula>
          <Segmented options={['one threshold', 'equal selection'] as Mode[]} value={mode} onChange={setMode} />
          <Slider
            label="\pi_A\ \text{(base rate A)}"
            value={baseA}
            onChange={setBaseA}
            min={0.05}
            max={0.95}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Slider
            label="\pi_B\ \text{(base rate B)}"
            value={baseB}
            onChange={setBaseB}
            min={0.05}
            max={0.95}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Slider label="threshold (group A)" value={t} onChange={setT} min={-3} max={3} step={0.05} digits={2} color={C.amber} />
          <Slider label="d\ \text{(how informative the score is)}" value={d} onChange={setD} min={0} max={4} step={0.1} digits={1} />
          <Divider />
          <Readout label="selection rate A / B" value={`${pct(a.sel)} / ${pct(b.sel)}`} color={sameSelection ? C.aqua : C.rose} />
          <Readout label="TPR A / B" value={`${pct(a.tpr)} / ${pct(b.tpr)}`} color={close(a.tpr, b.tpr) ? C.aqua : C.rose} />
          <Readout label="FPR A / B" value={`${pct(a.fpr)} / ${pct(b.fpr)}`} color={close(a.fpr, b.fpr) ? C.aqua : C.rose} />
          <Readout label="precision A / B" value={`${pct(a.ppv)} / ${pct(b.ppv)}`} />
          <Readout
            label="both criteria hold?"
            value={
              sameErrors && sameSelection ? 'yes' : sameErrors ? 'equal errors only' : sameSelection ? 'equal selection only' : 'neither'
            }
            color={sameErrors && sameSelection ? C.aqua : C.rose}
          />
        </>
      }
    >
      <Plane x={X} y={[-0.25, 2.45]} width={460} height={340} grid={false} axes={false}>
        <Group y0={BASE.A} base={baseA} t={t} d={d} name="group A" />
        <Group y0={BASE.B} base={baseB} t={tB} d={d} name="group B" />
        <Label at={[X[0], -0.25]} dy={-4} anchor="start" color={C.muted} plain>
          lower score
        </Label>
        <Label at={[X[1], -0.25]} dy={-4} anchor="end" color={C.muted} plain>
          higher score
        </Label>
      </Plane>
    </Figure>
  )
}
