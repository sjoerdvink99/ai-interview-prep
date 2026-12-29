import { useMemo, useState } from 'react'
import type { Vec } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { Arrow, C, Label, Path, Plane } from '@core/viz/Plane'

const N = 45

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const cluster = (seed: number, [cx, cy]: Vec, spread: number): Vec[] => {
  const r = rng(seed)
  return Array.from({ length: N }, () => {
    const u = Math.max(r(), 1e-9)
    const v = r()
    const rad = Math.sqrt(-2 * Math.log(u)) * spread
    return [cx + rad * Math.cos(2 * Math.PI * v), cy + rad * Math.sin(2 * Math.PI * v) * 0.8] as Vec
  })
}

const HONEST = cluster(7, [-1.1, -0.2], 0.55)
const DECEPTIVE = cluster(13, [1.1, 0.2], 0.55)
const SHIFTED = cluster(13, [-0.7, 1.7], 0.55)

export function ProbeViz() {
  const [angle, setAngle] = useState(0)
  const [offset, setOffset] = useState(0)
  const [shift, setShift] = useState(false)

  const deceptive = shift ? SHIFTED : DECEPTIVE
  const t = (angle * Math.PI) / 180
  const w: Vec = [Math.cos(t), Math.sin(t)]
  const stats = useMemo(() => {
    const radians = (angle * Math.PI) / 180
    const score = (p: Vec) => p[0] * Math.cos(radians) + p[1] * Math.sin(radians) - offset
    const tp = deceptive.filter((p) => score(p) > 0).length
    const tn = HONEST.filter((p) => score(p) <= 0).length
    return { acc: (tp + tn) / (2 * N), recall: tp / N, fpr: (N - tn) / N }
  }, [deceptive, angle, offset])

  const p0: Vec = [w[0] * offset, w[1] * offset]
  const dir: Vec = [-w[1], w[0]]
  const a: Vec = [p0[0] + dir[0] * 6, p0[1] + dir[1] * 6]
  const b: Vec = [p0[0] - dir[0] * 6, p0[1] - dir[1] * 6]

  return (
    <Figure
      caption="Each point is a model's internal activation for one example, squashed into two dimensions. Blue: examples where the model answered honestly. Rose: examples where it was induced to deceive. The dashed line is a linear probe: everything on the arrow's side is flagged as deceptive. Toggle the shift to see what happens if the deceptive cases start to look different, for example after training that penalised getting caught. The points are synthetic."
      controls={
        <>
          <Formula>{'\\text{flag} \\iff \\mathbf{w}^\\top \\mathbf{h} > b'}</Formula>
          <Slider label="probe angle (°)" value={angle} onChange={setAngle} min={-180} max={180} step={1} digits={0} color={C.aqua} />
          <Slider
            label="b\ \text{(threshold)}"
            value={offset}
            onChange={setOffset}
            min={-2.5}
            max={2.5}
            step={0.05}
            digits={2}
            color={C.amber}
          />
          <Toggle label="distribution shift in deceptive cases" checked={shift} onChange={setShift} />
          <Divider />
          <Readout label="accuracy" value={`${Math.round(stats.acc * 100)}%`} color={stats.acc > 0.85 ? C.aqua : C.rose} />
          <Readout label="deceptive caught" value={`${Math.round(stats.recall * 100)}%`} color={C.rose} />
          <Readout label="honest flagged" value={`${Math.round(stats.fpr * 100)}%`} color={C.blue} />
        </>
      }
    >
      <Plane x={[-3, 3]} y={[-2.6, 2.9]} width={460} height={420} grid={false} axes={false}>
        {HONEST.map((p, i) => (
          <circle key={`h${i}`} cx={(p[0] + 3) * (460 / 6)} cy={(2.9 - p[1]) * (420 / 5.5)} r={5} fill={C.blue} opacity={0.7} />
        ))}
        {deceptive.map((p, i) => (
          <circle key={`d${i}`} cx={(p[0] + 3) * (460 / 6)} cy={(2.9 - p[1]) * (420 / 5.5)} r={5} fill={C.rose} opacity={0.75} />
        ))}
        <Path points={[a, b]} color={C.ink} width={2} dashed />
        <Arrow from={p0} to={[p0[0] + w[0] * 0.8, p0[1] + w[1] * 0.8]} color={C.aqua} label="flag" />
        <Label at={[-2.9, 2.8]} dy={12} anchor="start" color={C.blue} plain>
          honest
        </Label>
        <Label at={[-2.9, 2.8]} dy={30} anchor="start" color={C.rose} plain>
          deceptive
        </Label>
      </Plane>
    </Figure>
  )
}
