import { useState } from 'react'
import { dot, fmt, softmax, type Vec } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Dot, Path, Plane } from '@core/viz/Plane'

const TOKENS: { name: string; u: Vec; color: string }[] = [
  { name: 'Paris', u: [0.4, 1.5], color: C.aqua },
  { name: 'France', u: [1.5, 0.2], color: C.orange },
  { name: 'city', u: [-1.4, 0.5], color: C.violet },
]

const STREAM: Vec[] = [
  [0.05, -0.1],
  [0.7, -0.3],
  [1.4, 0.1],
  [1.6, 0.9],
  [1.3, 1.9],
  [1, 2.6],
]

export function LogitLensViz() {
  const [layer, setLayer] = useState(2)
  const h = STREAM[layer]
  const logits = TOKENS.map((t) => dot(h, t.u))
  const probs = softmax(logits)
  const top = probs.indexOf(Math.max(...probs))

  return (
    <Figure
      caption="A hand-built toy with the prompt “The capital of France is”. The gray path is the residual stream from the embedding (layer 0) to the last layer (5). The blue arrow is the stream at the chosen layer. The bars show what the model would predict if it stopped there."
      controls={
        <>
          <Slider label="\text{layer } \ell" value={layer} onChange={setLayer} min={0} max={5} step={1} digits={0} />
          <Formula>{'p_\\ell = \\mathrm{softmax}(W_U\\,\\mathbf{h}_\\ell)'}</Formula>
          {TOKENS.map((t, i) => (
            <Readout key={t.name} label={`\\text{logit of ${t.name}}`} value={fmt(logits[i])} color={t.color} />
          ))}
          <Readout label="\text{top guess}" value={TOKENS[top].name} />
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[-2.5, 2.5]} y={[-1, 3.2]}>
          <Path points={STREAM} color={C.faint} width={2} />
          {STREAM.map((p, i) => (
            <Dot key={i} at={p} color={i === layer ? C.blue : C.faint} r={3.5} />
          ))}
          {TOKENS.map((t) => (
            <Arrow key={t.name} to={t.u} color={t.color} label={t.name} width={2} />
          ))}
          <Arrow to={h} color={C.blue} width={3} />
        </Plane>
        <Bars
          title={`prediction if the model stopped at layer ${layer}`}
          values={probs}
          labels={TOKENS.map((t) => t.name)}
          color={(i) => TOKENS[i].color}
          height={150}
        />
      </div>
    </Figure>
  )
}
