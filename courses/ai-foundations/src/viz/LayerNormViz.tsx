import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LABELS = ['1', '2', '3', '4', '5', '6', '7', '8']
const START = [1.2, 0.6, 1.4, 0.3, 0.9, 1.1, 0.5, 1.3]
const EPS = 1e-5
const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length
const spread = (v: number[]) => Math.sqrt(mean(v.map((x) => (x - mean(v)) ** 2)))

function ChangeInput({ label, next, onChange }: { label: string; next: number[]; onChange: (values: number[]) => void }) {
  return (
    <button className="chip" onClick={() => onChange(next)} disabled={next.some((v) => Math.abs(v) > 3)}>
      {label}
    </button>
  )
}

export function LayerNormViz() {
  const [x, setX] = useState(START)
  const [gamma, setGamma] = useState(1)
  const [beta, setBeta] = useState(0)
  const mu = mean(x)
  const sigma = Math.sqrt(spread(x) ** 2 + EPS)
  const centered = x.map((v) => v - mu)
  const out = centered.map((v) => gamma * (v / sigma) + beta)

  return (
    <Figure
      caption="Drag the top bars, or use the buttons to shift or stretch the whole input. Shifting and stretching leave the bottom row unchanged. LayerNorm keeps only the pattern of ups and downs, then sets its own mean (β) and spread (γ)."
      controls={
        <>
          <Formula>{'\\mathrm{LN}(\\mathbf{x}) = \\gamma \\odot \\frac{\\mathbf{x} - \\mu}{\\sigma} + \\beta'}</Formula>
          <Readout label="\mu\ \text{(input mean)}" value={fmt(mu)} color={C.blue} />
          <Readout label="\sigma\ \text{(input spread)}" value={fmt(sigma)} color={C.blue} />
          <div className="chip-row">
            <ChangeInput label="add 1 to all" next={x.map((v) => v + 1)} onChange={setX} />
            <ChangeInput label="double all" next={x.map((v) => v * 2)} onChange={setX} />
            <button className="chip" onClick={() => setX(START)}>
              reset
            </button>
          </div>
          <Divider />
          <Slider label="\gamma\ \text{(scale)}" value={gamma} onChange={setGamma} min={0.2} max={2} color={C.violet} />
          <Slider label="\beta\ \text{(shift)}" value={beta} onChange={setBeta} min={-1.5} max={1.5} color={C.violet} />
          <Readout label="\text{output mean}" value={fmt(mean(out))} color={C.violet} />
          <Readout label="\text{output spread}" value={fmt(spread(out))} color={C.violet} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="1. input x (drag a bar)"
          values={x}
          labels={LABELS}
          domain={[-3, 3]}
          onChange={(i, v) => setX(x.map((o, j) => (j === i ? v : o)))}
          digits={1}
          height={170}
        />
        <Bars
          title="2. center: x − μ (the mean is now 0)"
          values={centered}
          labels={LABELS}
          domain={[-3, 3]}
          color={C.aqua}
          digits={1}
          height={170}
        />
        <Bars
          title="3. divide by σ, then scale by γ and shift by β"
          values={out}
          labels={LABELS}
          domain={[-3, 3]}
          color={C.violet}
          digits={1}
          height={170}
        />
      </div>
    </Figure>
  )
}
