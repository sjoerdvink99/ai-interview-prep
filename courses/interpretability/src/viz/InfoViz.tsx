import { useState } from 'react'
import { crossEntropy, entropy, fmt } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { setProbability } from './DiscreteViz'
import { Figure, Formula, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const OUTCOMES = ['cat', 'dog', 'the', 'a']
const WIDTH = 440

export function InfoViz() {
  const [p, setP] = useState([0.6, 0.25, 0.1, 0.05])
  const [q, setQ] = useState([0.25, 0.25, 0.25, 0.25])
  const floor = (d: number[]) => d.map((x) => Math.max(x, 1e-6))
  const [h, ce] = [entropy(p), crossEntropy(p, floor(q))]
  const kl = ce - h
  const klBack = crossEntropy(q, floor(p)) - entropy(q)
  const max = Math.max(3, ce)
  const sx = (v: number) => (v / max) * WIDTH

  return (
    <Figure
      caption="p is how often each word really comes next; q is the model's guess. Drag the bars of either. The bottom bar shows cross-entropy split into entropy (blue, unavoidable surprise) plus KL (orange, extra surprise from guessing q instead of p)."
      controls={
        <>
          <Formula>{'H(p, q) = H(p) + D_{\\mathrm{KL}}(p \\,\\|\\, q)'}</Formula>
          <Readout label="H(p)\ \text{(entropy)}" value={`${fmt(h)} bits`} color={C.blue} />
          <Readout label="D_{\mathrm{KL}}(p \,\|\, q)" value={`${fmt(kl)} bits`} color={C.orange} />
          <Readout label="H(p, q)\ \text{(cross-entropy)}" value={`${fmt(ce)} bits`} />
          <Readout label="D_{\mathrm{KL}}(q \,\|\, p)" value={`${fmt(klBack)} bits`} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="p: how often each word really comes next (drag)"
          values={p}
          labels={OUTCOMES}
          onChange={(i, v) => setP(setProbability(p, i, v))}
          color={C.blue}
          width={WIDTH}
          height={160}
        />
        <Bars
          title="q: the model's guess (drag)"
          values={q}
          labels={OUTCOMES}
          onChange={(i, v) => setQ(setProbability(q, i, v))}
          color={C.aqua}
          width={WIDTH}
          height={160}
        />
        <svg viewBox={`0 0 ${WIDTH} 64`} style={{ width: '100%', overflow: 'visible' }}>
          <text className="viz-text" x={0} y={12}>
            Cross-entropy H(p, q)
          </text>
          <rect x={0} y={22} width={Math.max(2, sx(h) - 1)} height={22} rx={4} fill={C.blue} />
          <rect x={sx(h) + 1} y={22} width={Math.max(0, sx(kl) - 1)} height={22} rx={4} fill={C.orange} />
          <text className="viz-text" x={sx(h) / 2} y={60} textAnchor="middle">
            H(p)
          </text>
          {kl > 0.15 && (
            <text className="viz-text" x={sx(h) + sx(kl) / 2} y={60} textAnchor="middle">
              KL
            </text>
          )}
        </svg>
      </div>
    </Figure>
  )
}
