import { useState } from 'react'
import { add, dot, fmt, gaussianSampler, scale, sigmoid, sub, unit, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { Arrow, C, Dot, Handle, Label, Path, Plane, Segment } from '@core/viz/Plane'

type Mode = 'probe' | 'steer' | 'ablate'

const CENTER: Vec = [1.3, 0.9]
const AXIS = unit(CENTER)
const PERP: Vec = [-AXIS[1], AXIS[0]]

function cluster(sign: 1 | -1, seed: number): Vec[] {
  const g = gaussianSampler(seed)
  return Array.from({ length: 22 }, () => add(scale(CENTER, sign), add(scale(AXIS, 0.55 * g()), scale(PERP, 1.15 * g()))))
}

const mean = (pts: Vec[]) =>
  scale(
    pts.reduce((s, p) => add(s, p), [0, 0]),
    1 / pts.length,
  )

const POS = cluster(1, 7)
const NEG = cluster(-1, 19)
const MU_POS = mean(POS)
const MU_NEG = mean(NEG)
const V = sub(MU_POS, MU_NEG)
const V_HAT = unit(V)
const JITTER = Array.from({ length: 22 }, (_, i) => (((i * 37) % 11) / 10 - 0.5) * 0.7)

const threshold = (d: Vec, pos: Vec[], neg: Vec[]) => (dot(mean(pos), d) + dot(mean(neg), d)) / 2

function accuracy(dir: Vec, pos: Vec[], neg: Vec[]) {
  const d = unit(dir)
  const c = threshold(d, pos, neg)
  const correct = pos.filter((p) => dot(p, d) > c + 1e-9).length + neg.filter((p) => dot(p, d) <= c + 1e-9).length
  return correct / (pos.length + neg.length)
}

const pct = (x: number) => `${Math.round(x * 100)}%`
const line = (d: Vec, offset = 0): Vec[] => [
  add(scale(d, offset), scale([-d[1], d[0]], -9)),
  add(scale(d, offset), scale([-d[1], d[0]], 9)),
]

function Strip({
  dir,
  pos,
  neg,
  title,
  marks = [],
}: {
  dir: Vec
  pos: Vec[]
  neg: Vec[]
  title: string
  marks?: { at: number; color: string; label: string }[]
}) {
  const d = unit(dir)
  const c = threshold(d, pos, neg)
  return (
    <Plane x={[-5, 5]} y={[-0.75, 0.75]} grid={false} axes={false}>
      <text className="viz-text" x={2} y={11}>
        {title}
      </text>
      <Path
        points={[
          [-5, 0],
          [5, 0],
        ]}
        color={C.faint}
        width={1}
      />
      <Segment from={[c, -0.7]} to={[c, 0.7]} color={C.muted} />
      {neg.map((p, i) => (
        <Dot key={`n${i}`} at={[dot(p, d), JITTER[i]]} color={C.orange} r={3.5} opacity={0.8} />
      ))}
      {pos.map((p, i) => (
        <Dot key={`p${i}`} at={[dot(p, d), -JITTER[i]]} color={C.blue} r={3.5} opacity={0.8} />
      ))}
      {marks.map((m) => (
        <Dot key={m.label} at={[m.at, 0]} color={m.color} r={5.5} label={m.label} />
      ))}
    </Plane>
  )
}

function Points({ pos, neg }: { pos: Vec[]; neg: Vec[] }) {
  return (
    <>
      {neg.map((p, i) => (
        <Dot key={`n${i}`} at={p} color={C.orange} r={4} opacity={0.75} />
      ))}
      {pos.map((p, i) => (
        <Dot key={`p${i}`} at={p} color={C.blue} r={4} opacity={0.75} />
      ))}
    </>
  )
}

function Legend() {
  return (
    <>
      <Readout label="\text{positive inputs}" value={POS.length} color={C.blue} />
      <Readout label="\text{negative inputs}" value={NEG.length} color={C.orange} />
    </>
  )
}

function Means() {
  return (
    <>
      <Arrow from={MU_NEG} to={MU_POS} color={C.violet} width={3} />
      <Label at={add(scale(add(MU_POS, MU_NEG), 0.5), scale([-V_HAT[1], V_HAT[0]], 0.45))} color={C.violet}>
        v
      </Label>
      <Dot at={MU_NEG} color={C.ink} r={5} label="μ₋" />
      <Dot at={MU_POS} color={C.ink} r={5} label="μ₊" />
    </>
  )
}

function Probe() {
  const [w, setW] = useState<Vec>([2.4, -1.6])
  const [showMeans, setShowMeans] = useState(false)
  const d = unit(w)
  const c = threshold(d, POS, NEG)
  return (
    <Figure
      caption="Each dot is one activation vector. Drag the violet tip of w to choose a probe direction. The strip underneath squashes every dot onto that direction: if the colors separate there, the probe can tell the two groups apart. The dashed line is the probe's cut-off."
      controls={
        <>
          <Formula>{'\\text{score}(\\mathbf{h}) = \\mathbf{h}\\cdot\\hat{\\mathbf{w}}'}</Formula>
          <Readout label="\text{probe accuracy}" value={pct(accuracy(w, POS, NEG))} />
          <Readout label="\text{cut-off } c" value={fmt(c)} />
          <Legend />
          <Toggle label="Show class means" checked={showMeans} onChange={setShowMeans} />
          <button className="button" onClick={() => setW(scale(V_HAT, 3))}>
            Use difference of means
          </button>
        </>
      }
    >
      <div className="figure-stack">
        <Plane>
          <Path points={[scale(d, -9), scale(d, 9)]} color={C.faint} width={1} />
          <Path points={line(d, c)} color={C.muted} width={1.25} dashed />
          <Points pos={POS} neg={NEG} />
          {[...POS, ...NEG].map((p, i) => (
            <Dot key={i} at={scale(d, dot(p, d))} color={i < POS.length ? C.blue : C.orange} r={2} />
          ))}
          {showMeans && <Means />}
          <Arrow to={w} color={C.violet} label="w" />
          <Handle at={w} onChange={(p) => setW(p[0] || p[1] ? p : [0.1, 0])} color={C.violet} />
        </Plane>
        <Strip dir={w} pos={POS} neg={NEG} title="every dot projected onto ŵ" />
      </div>
    </Figure>
  )
}

function Steer() {
  const [h, setH] = useState<Vec>([-1.6, -0.6])
  const [alpha, setAlpha] = useState(0.8)
  const c = threshold(V_HAT, POS, NEG)
  const steered = add(h, scale(V, alpha))
  const p = (x: Vec) => sigmoid(2 * (dot(x, V_HAT) - c))
  return (
    <Figure
      caption="The violet arrow v runs from the negative mean μ₋ to the positive mean μ₊. The black dot h is one activation from a negative input. Steering adds α·v to it (violet step) and gives the steered activation h′ (aqua). Drag h anywhere; negative α pushes the other way."
      controls={
        <>
          <Formula>{"\\mathbf{h}' = \\mathbf{h} + \\alpha\\,\\mathbf{v}"}</Formula>
          <Slider
            label="\alpha\ \text{(strength)}"
            value={alpha}
            onChange={setAlpha}
            min={-1.5}
            max={1.5}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Readout label="P(\text{positive})\text{ for }\mathbf{h}'" value={pct(p(steered))} color={C.aqua} />
          <Readout label="P(\text{positive})\text{ for }\mathbf{h}" value={pct(p(h))} color={C.ink} />
          <Readout label="\mathbf{h}'\cdot\hat{\mathbf{v}}" value={fmt(dot(steered, V_HAT))} />
          <Readout label="\mathbf{h}\cdot\hat{\mathbf{v}}" value={fmt(dot(h, V_HAT))} />
          <Legend />
        </>
      }
    >
      <div className="figure-stack">
        <Plane>
          <Path points={line(V_HAT, c)} color={C.muted} width={1.25} dashed />
          <Points pos={POS} neg={NEG} />
          <Means />
          {alpha !== 0 && (
            <>
              <Arrow from={h} to={steered} color={C.violet} width={3} />
              <Dot at={steered} color={C.aqua} r={6} label="h′" />
            </>
          )}
          <Dot at={h} color={C.ink} r={4} label="h" />
          <Handle at={h} onChange={setH} color={C.ink} />
        </Plane>
        <Strip
          dir={V_HAT}
          pos={POS}
          neg={NEG}
          title="every dot projected onto v̂"
          marks={[
            { at: dot(h, V_HAT), color: C.ink, label: 'h' },
            ...(alpha !== 0 ? [{ at: dot(steered, V_HAT), color: C.aqua, label: 'h′' }] : []),
          ]}
        />
      </div>
    </Figure>
  )
}

function Ablate() {
  const [t, setT] = useState(0)
  const ablate = (p: Vec) => sub(p, scale(V_HAT, t * dot(p, V_HAT)))
  const pos = POS.map(ablate)
  const neg = NEG.map(ablate)
  const perp: Vec = [-V_HAT[1], V_HAT[0]]
  return (
    <Figure
      caption="Slide t from 0 to 1 to remove the v̂ part of every activation. Each dot slides parallel to v̂ until it lands on the dashed line v̂⊥ (everything perpendicular to v̂). At t = 1 the strip shows both groups stacked on the same value: the concept can no longer be read."
      controls={
        <>
          <Formula>{"\\mathbf{h}' = \\mathbf{h} - t\\,(\\mathbf{h}\\cdot\\hat{\\mathbf{v}})\\,\\hat{\\mathbf{v}}"}</Formula>
          <Slider label="t\ \text{(amount removed)}" value={t} onChange={setT} min={0} max={1} step={0.01} digits={2} color={C.violet} />
          <Readout label="\text{probe accuracy}" value={pct(accuracy(V_HAT, pos, neg))} />
          <Readout label="\text{avg reading, positive}" value={fmt(dot(mean(pos), V_HAT))} color={C.blue} />
          <Readout label="\text{avg reading, negative}" value={fmt(dot(mean(neg), V_HAT))} color={C.orange} />
        </>
      }
    >
      <div className="figure-stack">
        <Plane>
          <Path points={[scale(V_HAT, -9), scale(V_HAT, 9)]} color={C.violet} width={1} opacity={0.4} />
          <Path points={[scale(perp, -9), scale(perp, 9)]} color={C.ink} width={1.25} dashed />
          <Label at={scale(perp, 4.3)} color={C.muted} anchor="start" dy={-6}>
            v̂⊥
          </Label>
          <Points pos={pos} neg={neg} />
          <Arrow to={scale(V_HAT, 2)} color={C.violet} label="v̂" width={3} />
        </Plane>
        <Strip dir={V_HAT} pos={pos} neg={neg} title="every dot projected onto v̂" />
      </div>
    </Figure>
  )
}

export function SteerViz({ mode }: { mode: Mode }) {
  return mode === 'probe' ? <Probe /> : mode === 'steer' ? <Steer /> : <Ablate />
}
