import { useState } from 'react'
import { dot, fmt, softmax, type Vec } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout } from '@core/viz/Figure'
import { Arrow, C, Handle, Plane } from '@core/viz/Plane'

const TOKENS: { name: string; u: Vec; color: string }[] = [
  { name: 'cat', u: [1.5, 0.4], color: C.aqua },
  { name: 'dog', u: [0.3, 1.5], color: C.orange },
  { name: 'car', u: [-1.3, -0.8], color: C.violet },
]

export function UnembeddingViz() {
  const [h, setH] = useState<Vec>([1.6, 1.1])
  const logits = TOKENS.map((t) => dot(h, t.u))
  const probs = softmax(logits)

  return (
    <Figure
      caption="Each colored arrow is one token's readout direction u (a row of W_U). Drag the blue vector h. A token's logit is the dot product h · u: large when h points along its arrow, negative when h points away. The bars below are the softmax of the logits."
      controls={
        <>
          <Formula>{'\\boldsymbol{\\ell} = W_U\\,\\mathbf{h}'}</Formula>
          {TOKENS.map((t, i) => (
            <Readout
              key={t.name}
              label={`\\ell_{\\text{${t.name}}} = \\mathbf{h}\\cdot\\mathbf{u}_{\\text{${t.name}}}`}
              value={fmt(logits[i])}
              color={t.color}
            />
          ))}
          <Formula>{'p = \\mathrm{softmax}(\\boldsymbol{\\ell})'}</Formula>
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[-3, 3]} y={[-2.4, 2.4]} labels>
          {TOKENS.map((t) => (
            <Arrow key={t.name} to={t.u} color={t.color} label={t.name} width={2} />
          ))}
          <Arrow to={h} color={C.blue} label="h" width={3} />
          <Handle at={h} onChange={setH} color={C.blue} />
        </Plane>
        <Bars
          title="next-token probability"
          values={probs}
          labels={TOKENS.map((t) => t.name)}
          color={(i) => TOKENS[i].color}
          height={150}
        />
      </div>
    </Figure>
  )
}
