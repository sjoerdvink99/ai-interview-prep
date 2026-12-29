import { useState } from 'react'
import { fmt, gaussianSampler, range, relu } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { ControlLabel, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const DIMS = 8
const FEATURES = ['bridge', 'French', 'code', 'DNA', 'sarcasm', 'legal', 'number', 'deceit', 'rhyme', 'past', 'query', 'flatter']

const DICTIONARY = (() => {
  const g = gaussianSampler(42)
  return FEATURES.map(() => {
    const d = range(DIMS).map(() => g())
    const n = Math.hypot(...d)
    return d.map((x) => x / n)
  })
})()

const INPUTS = {
  bridge: { label: 'Le Golden Gate', code: { bridge: 1.2, French: 0.9 } },
  code: { label: 'def rhyme():', code: { code: 1.1, rhyme: 0.7 } },
  sarcasm: { label: 'Oh, great.', code: { sarcasm: 1.3 } },
} as const

type InputKey = keyof typeof INPUTS

const decode = (f: number[]) => range(DIMS).map((j) => f.reduce((s, fi, i) => s + fi * DICTIONARY[i][j], 0))
const encode = (x: number[], tau: number) => DICTIONARY.map((d) => relu(d.reduce((s, dj, j) => s + dj * x[j], 0) - tau))

export function SAEViz() {
  const [input, setInput] = useState<InputKey>('bridge')
  const [tau, setTau] = useState(0.3)
  const [clamp, setClamp] = useState(false)
  const truth: Record<string, number> = INPUTS[input].code
  const x = decode(FEATURES.map((name) => truth[name] ?? 0))
  const encoded = encode(x, tau)
  const f = clamp ? encoded.map((v, i) => (i === 0 ? 3 : v)) : encoded
  const xHat = decode(f)
  const error = xHat.reduce((s, v, j) => s + (x[j] - v) ** 2, 0)
  const l1 = f.reduce((s, v) => s + v, 0)
  const active = f.filter((v) => v > 1e-9).length

  return (
    <Figure
      caption="Top: the activation x, eight neurons that each carry a mix of concepts, so none of them is readable on its own. Bottom: the SAE's features f, one bar per concept. Blue bars are concepts that really are in the input; orange bars are false alarms that leak through when the threshold τ is low."
      controls={
        <>
          <ControlLabel>Pick an input</ControlLabel>
          <div className="chip-row">
            {(Object.keys(INPUTS) as InputKey[]).map((k) => (
              <button key={k} className="chip" aria-pressed={k === input} onClick={() => setInput(k)}>
                {INPUTS[k].label}
              </button>
            ))}
          </div>
          <Formula>{'\\mathbf{f} = \\mathrm{ReLU}(W_{\\text{enc}}\\mathbf{x} + \\mathbf{b}_{\\text{enc}})'}</Formula>
          <Slider label="\tau\ \text{(threshold)}" value={tau} onChange={setTau} min={0} max={1} step={0.02} digits={2} />
          <Readout label="\text{active features } \|\mathbf{f}\|_0" value={active} />
          <Readout label="\text{reconstruction error}" value={fmt(error, 3)} />
          <Readout label="\text{L1 penalty } \|\mathbf{f}\|_1" value={fmt(l1)} />
          <Toggle label="Clamp “bridge” to 3" checked={clamp} onChange={setClamp} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          values={clamp ? xHat : x}
          labels={range(DIMS).map((j) => `n${j + 1}`)}
          domain={[-1.5, 1.5]}
          color={clamp ? C.aqua : C.muted}
          width={640}
          height={200}
          title={clamp ? 'Steered activation x̂, decoded from f' : 'Activation x: 8 mixed neurons'}
        />
        <Bars
          values={f}
          labels={FEATURES}
          domain={[0, 3]}
          color={(i) => (truth[FEATURES[i]] || (clamp && i === 0) ? C.blue : C.orange)}
          width={640}
          height={200}
          title="SAE features f: 12 concepts, mostly zero"
        />
      </div>
    </Figure>
  )
}
