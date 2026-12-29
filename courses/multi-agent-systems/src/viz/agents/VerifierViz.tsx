import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const MAX_N = 20

function withVerifier(p: number, tpr: number, fpr: number, n: number) {
  const accept = p * tpr + (1 - p) * fpr
  const reject = 1 - accept
  const attempts = accept > 0 ? (1 - reject ** n) / accept : n
  return { success: p * tpr * attempts, attempts }
}

export function VerifierViz() {
  const [p, setP] = useState(0.3)
  const [tpr, setTpr] = useState(0.9)
  const [fpr, setFpr] = useState(0.1)
  const [n, setN] = useState(5)

  const ns = range(MAX_N).map((i) => i + 1)
  const oracle = ns.map((k) => [k, 1 - (1 - p) ** k] as [number, number])
  const verified = ns.map((k) => [k, withVerifier(p, tpr, fpr, k).success] as [number, number])
  const now = withVerifier(p, tpr, fpr, n)
  const ceiling = (p * tpr) / (p * tpr + (1 - p) * fpr || 1)

  return (
    <Figure
      caption="Sample an attempt, let a verifier judge it, and retry until it accepts one or the budget of N attempts runs out. The dashed curve is a perfect verifier: it succeeds whenever any attempt was right (pass@N). The aqua curve is a real one that misses some good attempts and lets some bad ones through. It flattens at a ceiling set by how often the verifier is fooled, no matter how many attempts you buy."
      controls={
        <>
          <Formula>{'\\text{pass@}N = 1-(1-p)^N'}</Formula>
          <Slider
            label="p \text{ (one attempt is right)}"
            value={p}
            onChange={setP}
            min={0.05}
            max={0.9}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Slider
            label="\text{verifier accepts good}"
            value={tpr}
            onChange={setTpr}
            min={0.5}
            max={1}
            step={0.05}
            digits={2}
            color={C.aqua}
          />
          <Slider
            label="\text{verifier accepts bad}"
            value={fpr}
            onChange={setFpr}
            min={0}
            max={0.5}
            step={0.05}
            digits={2}
            color={C.rose}
          />
          <Slider label="N \text{ (attempt budget)}" value={n} onChange={setN} min={1} max={MAX_N} step={1} digits={0} />
          <Divider />
          <Readout label="\text{one attempt}" value={fmt(p)} color={C.muted} />
          <Readout label="\text{perfect verifier}" value={fmt(1 - (1 - p) ** n)} color={C.ink} />
          <Readout label="\text{this verifier}" value={fmt(now.success)} color={C.aqua} />
          <Readout label="\text{ceiling as } N\to\infty" value={fmt(ceiling)} color={C.rose} />
          <Readout label="\text{expected attempts}" value={fmt(now.attempts, 1)} color={C.amber} />
        </>
      }
    >
      <Plane x={[-1.5, 21]} y={[-0.12, 1.08]} width={460} height={300} grid={false} axes={false}>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <Segment from={[1, v]} to={[MAX_N, v]} color={C.faint} />
            <Label at={[0.6, v]} dy={4} anchor="end" color={C.muted} plain>
              {String(v)}
            </Label>
          </g>
        ))}
        {[1, 5, 10, 15, 20].map((k) => (
          <Label key={k} at={[k, 0]} dy={18} color={C.muted} plain>
            {String(k)}
          </Label>
        ))}
        <Label at={[10.5, -0.12]} dy={10} color={C.muted} plain>
          attempts N
        </Label>
        <Path
          points={[
            [1, p],
            [MAX_N, p],
          ]}
          color={C.muted}
          width={2}
        />
        <Path points={oracle} color={C.ink} width={2} dashed />
        <Path points={verified} color={C.aqua} width={3} />
        <Segment from={[1, ceiling]} to={[MAX_N, ceiling]} color={C.rose} />
        <Segment from={[n, 0]} to={[n, 1]} color={C.muted} />
        <Dot at={[n, now.success]} color={C.aqua} r={6} />
      </Plane>
    </Figure>
  )
}
