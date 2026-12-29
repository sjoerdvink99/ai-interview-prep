import { useMemo, useState } from 'react'
import { angle, dot, eigen, fmt, fromAngle, gaussianSampler, range, scale, type Mat, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Toggle } from '@core/viz/Figure'
import { Arrow, C, Dot, Handle, Label, Path, Plane, Segment } from '@core/viz/Plane'

function makeCloud(): Vec[] {
  const g = gaussianSampler(7)
  const raw = range(70).map(() => {
    const [p, q] = [1.7 * g(), 0.55 * g()]
    const t = Math.PI / 6
    return [p * Math.cos(t) - q * Math.sin(t), p * Math.sin(t) + q * Math.cos(t)] as Vec
  })
  const mean = raw.reduce((s, p) => [s[0] + p[0] / raw.length, s[1] + p[1] / raw.length] as Vec, [0, 0] as Vec)
  return raw.map((p) => [p[0] - mean[0], p[1] - mean[1]])
}

export function PCAViz() {
  const points = useMemo(makeCloud, [])
  const cov = useMemo<Mat>(() => {
    const n = points.length
    const sxx = points.reduce((s, p) => s + p[0] * p[0], 0) / n
    const syy = points.reduce((s, p) => s + p[1] * p[1], 0) / n
    const sxy = points.reduce((s, p) => s + p[0] * p[1], 0) / n
    return [sxx, sxy, sxy, syy]
  }, [points])
  const [pc1, pc2] = eigen(cov)
  const [theta, setTheta] = useState(2)
  const [showPCs, setShowPCs] = useState(false)
  const w = fromAngle(theta)
  const variance = points.reduce((s, p) => s + dot(p, w) ** 2, 0) / points.length
  const total = cov[0] + cov[3]
  const R = 4

  return (
    <Figure
      caption="Drag the aqua handle to turn the direction w. Each gray point drops onto the line (aqua dots). Look for the direction where the aqua dots spread out the most, then press Snap to PC1 to check."
      controls={
        <>
          <Formula>{`\\operatorname{Var}(\\mathbf{w}) = \\mathbf{w}^\\top \\Sigma\\, \\mathbf{w}`}</Formula>
          <Readout label="\text{spread along } \mathbf{w}" value={fmt(variance)} color={C.aqua} />
          <Readout label="\text{share of total spread}" value={`${fmt((100 * variance) / total, 0)}%`} />
          <Readout label="\lambda_1\ \text{(largest possible)}" value={fmt(pc1.value)} color={C.blue} />
          <Readout label="\lambda_2\ \text{(smallest possible)}" value={fmt(pc2.value)} color={C.orange} />
          <button className="chip" onClick={() => setTheta(angle(pc1.vector))}>
            Snap to PC1
          </button>
          <Toggle label="Show principal axes" checked={showPCs} onChange={setShowPCs} />
        </>
      }
    >
      <Plane x={[-5, 5]} y={[-5, 5]}>
        <Path points={[scale(w, -10), scale(w, 10)]} color={C.aqua} width={1.5} />
        {points.map((p, n) => {
          const proj = scale(w, dot(p, w))
          return (
            <g key={n}>
              <Segment from={p} to={proj} color={C.faint} width={1} />
              <Dot at={p} color={C.ink} r={3} opacity={0.55} />
              <Dot at={proj} color={C.aqua} r={2.6} />
            </g>
          )
        })}
        {showPCs && (
          <>
            <Arrow to={scale(pc1.vector, 2 * Math.sqrt(pc1.value))} color={C.blue} label="PC1" width={3} />
            <Arrow to={scale(pc2.vector, 2 * Math.sqrt(pc2.value))} color={C.orange} label="PC2" width={3} />
          </>
        )}
        <Label at={scale(w, R + 0.6)} color={C.aqua} dy={5}>
          w
        </Label>
        <Handle at={scale(w, R)} onChange={(p) => setTheta(angle(p))} color={C.aqua} snap={0.01} />
      </Plane>
    </Figure>
  )
}
