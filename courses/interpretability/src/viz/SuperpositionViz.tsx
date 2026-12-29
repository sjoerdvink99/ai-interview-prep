import { useState } from 'react'
import { add, dot, fmt, fromAngle, linspace, relu, scale, type Vec } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Label, Path, Plane } from '@core/viz/Plane'

const NAMES = ['cat', 'French', 'code', 'DNA', 'legal', 'math', 'music']

export function SuperpositionViz() {
  const [n, setN] = useState(5)
  const [active, setActive] = useState<number[]>([0])
  const [bias, setBias] = useState(0)
  const features = NAMES.slice(0, n).map((_, i) => fromAngle(Math.PI / 2 + (2 * Math.PI * i) / n))
  const on = active.filter((i) => i < n)
  const h = on.reduce<Vec>((s, i) => add(s, features[i]), [0, 0])
  const out = features.map((w) => relu(dot(w, h) + bias))
  const interference = out.reduce((s, o, i) => (on.includes(i) ? s : s + o), 0)
  const toggle = (i: number) => setActive(on.includes(i) ? on.filter((j) => j !== i) : [...on, i])

  return (
    <Figure
      caption="Each gray arrow is one feature's direction wᵢ, all squeezed into a 2-dimensional space. Features you switch on turn blue, and the hidden vector h (aqua) is their sum. The bars read every feature back out with a dot product: blue bars are features that really are on, orange bars are interference (false signal)."
      controls={
        <>
          <Slider label="n\ \text{(number of features)}" value={n} onChange={setN} min={2} max={7} step={1} digits={0} />
          <ControlLabel>Switch features on</ControlLabel>
          <div className="chip-row">
            {NAMES.slice(0, n).map((name, i) => (
              <button key={name} className="chip" aria-pressed={on.includes(i)} onClick={() => toggle(i)}>
                {name}
              </button>
            ))}
          </div>
          <Slider label="b\ \text{(bias)}" value={bias} onChange={setBias} min={-1} max={0} step={0.05} digits={2} />
          <Formula>{'\\hat{x}_i = \\mathrm{ReLU}(\\mathbf{w}_i\\cdot\\mathbf{h} + b)'}</Formula>
          <Readout label="\text{total interference}" value={fmt(interference)} color={C.orange} />
          <Readout label="\text{features per dimension}" value={`${n} / 2`} />
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[-1.8, 1.8]} y={[-1.8, 1.8]} grid={0.5}>
          <Path points={linspace(0, 2 * Math.PI, 64).map((t) => fromAngle(t))} color={C.faint} width={1} />
          {features.map((w, i) => (
            <g key={i}>
              <Arrow
                to={w}
                color={on.includes(i) ? C.blue : C.muted}
                width={on.includes(i) ? 3 : 1.75}
                opacity={on.includes(i) ? 1 : 0.7}
              />
              <Label at={scale(w, 1.3)} color={on.includes(i) ? C.blue : C.muted} dy={5}>
                {NAMES[i]}
              </Label>
            </g>
          ))}
          {on.length > 0 && (
            <>
              <Arrow to={h} color={C.aqua} width={3.5} />
              <Label at={add(h, [0.12, -0.12])} color={C.aqua} anchor="start" dy={5}>
                h
              </Label>
            </>
          )}
        </Plane>
        <Bars
          values={out}
          labels={NAMES.slice(0, n)}
          domain={[0, 2]}
          color={(i) => (on.includes(i) ? C.blue : C.orange)}
          height={170}
          title="Read-out of each feature, ReLU(wᵢ·h + b)"
        />
      </div>
    </Figure>
  )
}
