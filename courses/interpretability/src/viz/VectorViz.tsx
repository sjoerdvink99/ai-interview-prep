import { useState } from 'react'
import { add, angle, dot, fmt, norm, project, scale, sub, unit, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Handle, Label, Path, Plane, Segment, useFrame } from '@core/viz/Plane'

type Mode = 'norm' | 'add' | 'scale' | 'dot' | 'project'

function AngleArc({ a, b, r = 0.9 }: { a: Vec; b: Vec; r?: number }) {
  const { sx, sy } = useFrame()
  const [t1, t2] = [angle(a), angle(b)]
  let delta = t2 - t1
  if (delta > Math.PI) delta -= 2 * Math.PI
  if (delta < -Math.PI) delta += 2 * Math.PI
  const points = Array.from({ length: 24 }, (_, i) => t1 + (delta * i) / 23).map((t) => `${sx(r * Math.cos(t))},${sy(r * Math.sin(t))}`)
  const mid = t1 + delta / 2
  return (
    <g>
      <polyline points={points.join(' ')} fill="none" stroke={C.muted} strokeWidth={1.5} />
      <text
        className="viz-label"
        x={sx((r + 0.45) * Math.cos(mid))}
        y={sy((r + 0.45) * Math.sin(mid)) + 5}
        textAnchor="middle"
        fill={C.muted}
      >
        θ
      </text>
    </g>
  )
}

const CAPTIONS: Record<Mode, string> = {
  norm: 'Drag the tip of u. The dashed legs are its two components; the arrow is the long side of a right triangle, so its length comes from Pythagoras.',
  add: 'Drag the tips of u and v. Walking along u and then along v (dashed) lands at the same point as u + v, whichever order you walk.',
  scale: 'Move the slider. Multiplying by c stretches u by |c|; a negative c also flips it around.',
  dot: 'Drag the tips of u and v. Watch the dot product shrink to 0 at a right angle and turn negative past it.',
  project:
    'Drag the tips of u and v. The aqua arrow is the shadow of u on the line through v; the violet arrow is what is left over, always at a right angle to v.',
}

const vec = (v: Vec) => `\\begin{bmatrix}${fmt(v[0], 1)}\\\\${fmt(v[1], 1)}\\end{bmatrix}`

export function VectorViz({ mode }: { mode: Mode }) {
  const [u, setU] = useState<Vec>(mode === 'project' ? [2, 3] : [3, 1])
  const [v, setV] = useState<Vec>(mode === 'project' ? [1.5, 0.5] : [1, 2.5])
  const [k, setK] = useState(1.5)
  const showV = mode !== 'norm' && mode !== 'scale'
  const p = project(u, v)
  const cos = dot(u, v) / (norm(u) * norm(v) || 1)

  const controls = {
    norm: (
      <>
        <Formula>{`\\mathbf{u} = ${vec(u)}`}</Formula>
        <Readout label="u_1" value={fmt(u[0], 1)} color={C.blue} />
        <Readout label="u_2" value={fmt(u[1], 1)} color={C.blue} />
        <Readout label="\|\mathbf{u}\| = \sqrt{u_1^2 + u_2^2}" value={fmt(norm(u))} />
      </>
    ),
    add: (
      <>
        <Formula>{`${vec(u)} + ${vec(v)} = ${vec(add(u, v))}`}</Formula>
        <Readout label="\mathbf{u}" value={`(${fmt(u[0], 1)}, ${fmt(u[1], 1)})`} color={C.blue} />
        <Readout label="\mathbf{v}" value={`(${fmt(v[0], 1)}, ${fmt(v[1], 1)})`} color={C.orange} />
        <Readout label="\mathbf{u}+\mathbf{v}" value={`(${fmt(u[0] + v[0], 1)}, ${fmt(u[1] + v[1], 1)})`} color={C.aqua} />
      </>
    ),
    scale: (
      <>
        <Slider label="c\ \text{(scale factor)}" value={k} onChange={setK} min={-2} max={2} />
        <Formula>{`${fmt(k, 1)} \\cdot ${vec(u)} = ${vec(scale(u, k))}`}</Formula>
        <Readout label="\|\mathbf{u}\|" value={fmt(norm(u))} color={C.blue} />
        <Readout label="\|c\mathbf{u}\| = |c|\,\|\mathbf{u}\|" value={fmt(Math.abs(k) * norm(u))} color={C.aqua} />
      </>
    ),
    dot: (
      <>
        <Formula>{`\\mathbf{u}\\cdot\\mathbf{v} = u_1 v_1 + u_2 v_2`}</Formula>
        <Readout label="\mathbf{u}\cdot\mathbf{v}" value={fmt(dot(u, v))} />
        <Readout label="\|\mathbf{u}\|\,\|\mathbf{v}\|" value={fmt(norm(u) * norm(v))} />
        <Readout label="\cos\theta" value={fmt(cos)} />
        <Readout label="\theta" value={`${fmt((Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI, 0)}°`} />
      </>
    ),
    project: (
      <>
        <Formula>{`\\text{proj}_{\\mathbf{v}}\\mathbf{u} = \\frac{\\mathbf{u}\\cdot\\mathbf{v}}{\\mathbf{v}\\cdot\\mathbf{v}}\\,\\mathbf{v}`}</Formula>
        <Readout label="\text{shadow length } \mathbf{u}\cdot\hat{\mathbf{v}}" value={fmt(dot(u, v) / (norm(v) || 1))} color={C.aqua} />
        <Readout label="\text{proj}_{\mathbf{v}}\mathbf{u}" value={`(${fmt(p[0])}, ${fmt(p[1])})`} color={C.aqua} />
        <Readout label="\text{residual } \mathbf{u}_\perp" value={`(${fmt(u[0] - p[0])}, ${fmt(u[1] - p[1])})`} color={C.violet} />
      </>
    ),
  }[mode]

  return (
    <Figure controls={controls} caption={CAPTIONS[mode]}>
      <Plane labels>
        {mode === 'norm' && (
          <>
            <Segment from={[0, 0]} to={[u[0], 0]} color={C.blue} />
            <Segment from={[u[0], 0]} to={u} color={C.blue} />
          </>
        )}
        {mode === 'add' && (
          <>
            <Arrow from={u} to={add(u, v)} color={C.orange} dashed opacity={0.6} />
            <Arrow from={v} to={add(u, v)} color={C.blue} dashed opacity={0.6} />
            <Arrow to={add(u, v)} color={C.aqua} label="u+v" />
          </>
        )}
        {mode === 'scale' && <Arrow to={scale(u, k)} color={C.aqua} label="cu" width={5} opacity={0.55} />}
        {mode === 'dot' && <AngleArc a={u} b={v} />}
        {mode === 'project' && (
          <>
            <Path points={[scale(v, -10), scale(v, 10)]} color={C.faint} width={1} />
            <Arrow to={p} color={C.aqua} label="proj" width={5} opacity={0.75} />
            <Arrow from={p} to={u} color={C.violet} width={2.5} />
            <Label at={add(scale(add(p, u), 0.5), scale(unit(v), 0.45))} color={C.violet} anchor="start">
              u⊥
            </Label>
            <Path
              points={[
                sub(p, scale(v, 0.12 / norm(v))),
                sub(add(p, scale(sub(u, p), 0.25 / (norm(sub(u, p)) || 1))), scale(v, 0.12 / norm(v))),
              ]}
              color={C.muted}
              width={1}
            />
          </>
        )}
        <Arrow to={u} color={C.blue} label="u" />
        {showV && <Arrow to={v} color={C.orange} label="v" />}
        <Handle at={u} onChange={setU} color={C.blue} />
        {showV && <Handle at={v} onChange={setV} color={C.orange} />}
      </Plane>
    </Figure>
  )
}
