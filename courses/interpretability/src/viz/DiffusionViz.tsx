import { useEffect, useMemo, useState } from 'react'
import { add, fmt, gaussianSampler, norm, range, scale, sub, type Vec } from '@core/lib/math'
import { Heatmap } from '@core/viz/Heatmap'
import { ControlLabel, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { Arrow, C, Dot, Label, Path, Plane } from '@core/viz/Plane'

const CLASSES = [
  { name: 'cats', mean: [-2, 1.5] as Vec, color: C.blue },
  { name: 'dogs', mean: [2, 1.5] as Vec, color: C.orange },
  { name: 'birds', mean: [0, -2] as Vec, color: C.aqua },
] as const

type ClassName = (typeof CLASSES)[number]['name']

const EXTENT = 4
const SPREAD = 0.6
const LEVELS = 30
const STEPS = 4
const ETA = 0.4
const COUNT = 40
const TRAIL = 14
const SIGMAS = range(LEVELS).map((i) => 3 * (0.05 / 3) ** (i / (LEVELS - 1)))
const ARROWS = range(7).flatMap((i) => range(7).map((j): Vec => [i - 3, j - 3]))

function posterior(x: Vec, sigma: number) {
  const s2 = SPREAD ** 2 + sigma ** 2
  const logs = CLASSES.map(({ mean }) => -((x[0] - mean[0]) ** 2 + (x[1] - mean[1]) ** 2) / (2 * s2))
  const m = Math.max(...logs)
  const e = logs.map((l) => Math.exp(l - m))
  const z = e.reduce((a, b) => a + b, 0)
  return { s2, r: e.map((v) => v / z), density: (z * Math.exp(m)) / s2 }
}

function score(x: Vec, sigma: number, target: number, w: number): Vec {
  const { s2, r } = posterior(x, sigma)
  const uncond = CLASSES.reduce<Vec>((acc, { mean }, k) => add(acc, scale(sub(mean, x), r[k] / s2)), [0, 0])
  const cond = scale(sub(CLASSES[target].mean, x), 1 / s2)
  return add(uncond, scale(sub(cond, uncond), w))
}

function sample(target: number, w: number) {
  const z = gaussianSampler(7)
  let xs = range(COUNT).map((): Vec => [3 * z(), 3 * z()])
  const frames = [xs]
  for (const sigma of SIGMAS) {
    const eps = ETA * (sigma ** 2 + SPREAD ** 2)
    for (let k = 0; k < STEPS; k++) {
      xs = xs.map((x) => add(add(x, scale(score(x, sigma, target, w), eps / 2)), [Math.sqrt(eps) * z(), Math.sqrt(eps) * z()]))
      frames.push(xs)
    }
  }
  return frames
}

const inside = ([x, y]: Vec): Vec => [Math.max(-EXTENT, Math.min(EXTENT, x)), Math.max(-EXTENT, Math.min(EXTENT, y))]
const sigmaAt = (frame: number) => SIGMAS[Math.min(LEVELS - 1, Math.floor(Math.max(0, frame - 1) / STEPS))]
const classOf = (x: Vec) => {
  const { r } = posterior(x, 0)
  return r.indexOf(Math.max(...r))
}

export function DiffusionViz() {
  const [target, setTarget] = useState<ClassName>('birds')
  const [w, setW] = useState(0)
  const [frame, setFrame] = useState<number | null>(null)
  const t = CLASSES.findIndex((c) => c.name === target)
  const frames = useMemo(() => sample(t, w), [t, w])
  const current = frame ?? frames.length - 1
  const sigma = sigmaAt(current)
  const xs = frames[current]
  const counts = CLASSES.map((_, k) => xs.filter((x) => classOf(x) === k).length)

  useEffect(() => {
    if (frame === null) return
    if (frame >= frames.length - 1) return setFrame(null)
    const id = requestAnimationFrame(() => setFrame(frame + 1))
    return () => cancelAnimationFrame(id)
  }, [frame, frames])

  return (
    <Figure
      caption="Three blobs of 2D 'images': cats, dogs and birds. Gray shading shows where data is likely; the gray arrows (the score) point toward more likely places. Press Animate to watch 40 samples start as random noise and follow the arrows. Raise w to add the guidance vector and pull samples toward the class you picked."
      controls={
        <>
          <button className="button" onClick={() => setFrame(0)}>
            {frame === null ? 'Animate sampling' : 'Sampling…'}
          </button>
          <ControlLabel>Steer toward</ControlLabel>
          <Segmented options={CLASSES.map((c) => c.name)} value={target} onChange={setTarget} />
          <Slider label="w\ \text{(guidance strength)}" value={w} onChange={setW} min={0} max={6} step={0.1} color={C.violet} />
          <Formula>{'\\tilde{\\mathbf{s}} = \\mathbf{s}(\\mathbf{x}) + w\\,\\nabla \\log p(y \\mid \\mathbf{x})'}</Formula>
          {CLASSES.map((c, k) => (
            <Readout
              key={c.name}
              label={`\\text{samples that are ${c.name}}`}
              value={`${Math.round((100 * counts[k]) / COUNT)}%`}
              color={c.color}
            />
          ))}
          <Readout label="\text{noise level } \sigma_t" value={fmt(sigma)} />
        </>
      }
    >
      <Plane x={[-EXTENT, EXTENT]} y={[-EXTENT, EXTENT]} grid={false} axes={false}>
        <Heatmap
          value={(p) => posterior(p, sigma).density}
          deps={[sigma]}
          normalize
          gamma={0.6}
          color="--ink"
          floor={0}
          strength={0.18}
          res={120}
        />
        {ARROWS.map((p) => {
          const s = score(p, sigma, t, w)
          const len = Math.min(0.45, 0.12 * norm(s))
          return <Arrow key={p.join()} from={p} to={add(p, scale(s, len / (norm(s) || 1)))} color={C.muted} width={1.25} opacity={0.55} />
        })}
        {frame !== null &&
          range(COUNT).map((i) => (
            <Path
              key={i}
              points={frames.slice(Math.max(0, current - TRAIL), current + 1).map((f) => f[i])}
              color={CLASSES[classOf(xs[i])].color}
              width={1.25}
              opacity={0.35}
            />
          ))}
        {xs.map((x, i) => (
          <Dot key={i} at={inside(x)} r={3.5} color={CLASSES[classOf(x)].color} />
        ))}
        {CLASSES.map((c) => (
          <Label key={c.name} at={add(c.mean, [0, 1.05])} color={c.color}>
            {c.name}
          </Label>
        ))}
      </Plane>
    </Figure>
  )
}
