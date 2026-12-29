import { useState } from 'react'
import { add, dot, fmt, gaussianSampler, norm, scale, sub, unit, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { Arrow, C, Dot, Path, Plane } from '@core/viz/Plane'

type Method = 'none' | 'ablate' | 'leace'
type Cov = [number, number, number]

const AXIS = unit([Math.cos(0.6), Math.sin(0.6)])
const PERP: Vec = [-AXIS[1], AXIS[0]]
const SHIFT: Vec = [0.15, 0.7]

function cloud(sign: 1 | -1, seed: number): Vec[] {
  const g = gaussianSampler(seed)
  return Array.from({ length: 40 }, () => add(scale(SHIFT, sign), add(scale(AXIS, 1.5 * g()), scale(PERP, 0.32 * g()))))
}

const mean = (pts: Vec[]) =>
  scale(
    pts.reduce((s, p) => add(s, p), [0, 0]),
    1 / pts.length,
  )

function covariance(pts: Vec[], mu: Vec): Cov {
  const c = pts.reduce<Cov>(
    (s, p) => {
      const [x, y] = sub(p, mu)
      return [s[0] + x * x, s[1] + x * y, s[2] + y * y]
    },
    [0, 0, 0],
  )
  return [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length]
}

const solve = ([a, b, d]: Cov, [x, y]: Vec): Vec => {
  const det = a * d - b * b
  return [(d * x - b * y) / det, (a * y - b * x) / det]
}

const POS = cloud(1, 11)
const NEG = cloud(-1, 23)
const ALL = [...POS, ...NEG]
const MU = mean(ALL)
const DELTA = sub(mean(POS), mean(NEG))
const SIGMA = covariance(ALL, MU)

const DIRECTIONS: Record<Exclude<Method, 'none'>, Vec> = {
  ablate: scale(DELTA, 1 / dot(DELTA, DELTA)),
  leace: (() => {
    const s = solve(SIGMA, DELTA)
    return scale(s, 1 / dot(s, DELTA))
  })(),
}

function erase(method: Method, t: number) {
  if (method === 'none' || t === 0) return { pos: POS, neg: NEG }
  const a = DIRECTIONS[method]
  const f = (x: Vec) => sub(x, scale(DELTA, t * dot(a, sub(x, MU))))
  return { pos: POS.map(f), neg: NEG.map(f) }
}

function fisherAccuracy(pos: Vec[], neg: Vec[]) {
  const [m1, m0] = [mean(pos), mean(neg)]
  const delta = sub(m1, m0)
  if (norm(delta) < 1e-6) return 0.5
  const [c1, c0] = [covariance(pos, m1), covariance(neg, m0)]
  const pooled: Cov = [(c1[0] + c0[0]) / 2 + 1e-6, (c1[1] + c0[1]) / 2, (c1[2] + c0[2]) / 2 + 1e-6]
  const w = solve(pooled, delta)
  const c = (dot(w, m1) + dot(w, m0)) / 2
  const correct = pos.filter((p) => dot(w, p) > c).length + neg.filter((p) => dot(w, p) <= c).length
  return correct / (pos.length + neg.length)
}

export function ErasureViz() {
  const [method, setMethod] = useState<Method>('leace')
  const [t, setT] = useState(1)
  const { pos, neg } = erase(method, t)
  const moved = [...pos, ...neg]
  const msd = moved.reduce((s, p, i) => s + norm(sub(p, ALL[i])) ** 2, 0) / moved.length
  const [m1, m0] = [mean(pos), mean(neg)]
  const a = method === 'none' ? null : unit(DIRECTIONS[method])
  const along = a && ([-a[1], a[0]] as Vec)

  return (
    <Figure
      caption="Blue and orange dots are two classes, for example activations of images with and without a concept. The violet arrow joins the two class averages. Pick a method and slide t from 0 to 1 to watch the erasure happen. Faint dots show where points started. Compare how far each method has to move the points (last readout)."
      controls={
        <>
          <Segmented
            options={[
              { value: 'none', label: 'None' },
              { value: 'ablate', label: 'Ablate δ' },
              { value: 'leace', label: 'LEACE' },
            ]}
            value={method}
            onChange={setMethod}
          />
          <Formula>
            {method === 'leace'
              ? "\\mathbf{x}' = \\mathbf{x} - \\boldsymbol{\\delta}\\,\\frac{\\boldsymbol{\\delta}^\\top\\Sigma^{-1}(\\mathbf{x} - \\boldsymbol{\\mu})}{\\boldsymbol{\\delta}^\\top\\Sigma^{-1}\\boldsymbol{\\delta}}"
              : method === 'ablate'
                ? "\\mathbf{x}' = \\mathbf{x} - \\boldsymbol{\\delta}\\,\\frac{\\boldsymbol{\\delta}^\\top(\\mathbf{x} - \\boldsymbol{\\mu})}{\\boldsymbol{\\delta}^\\top\\boldsymbol{\\delta}}"
                : "\\mathbf{x}' = \\mathbf{x}"}
          </Formula>
          {method !== 'none' && <Slider label="t" value={t} onChange={setT} min={0} max={1} step={0.05} digits={2} />}
          <Readout label="\text{trained linear probe}" value={`${Math.round(fisherAccuracy(pos, neg) * 100)}%`} />
          <Readout label="\text{gap between means}" value={fmt(norm(sub(m1, m0)))} color={C.violet} />
          <Readout label="\text{avg. movement } \mathbb{E}\|\mathbf{x}' - \mathbf{x}\|^2" value={fmt(msd)} />
        </>
      }
    >
      <Plane x={[-4.5, 4.5]} y={[-4.5, 4.5]}>
        {a && along && <Path points={[add(MU, scale(along, -9)), add(MU, scale(along, 9))]} color={C.muted} width={1.25} dashed />}
        {t > 0 &&
          method !== 'none' &&
          ALL.map((p, i) => <Dot key={`g${i}`} at={p} color={i < POS.length ? C.blue : C.orange} r={2.5} opacity={0.18} />)}
        {neg.map((p, i) => (
          <Dot key={`n${i}`} at={p} color={C.orange} r={4} opacity={0.8} />
        ))}
        {pos.map((p, i) => (
          <Dot key={`p${i}`} at={p} color={C.blue} r={4} opacity={0.8} />
        ))}
        <Arrow from={m0} to={m1} color={C.violet} width={3} />
        {norm(sub(m1, m0)) < 0.4 ? (
          <Dot at={m0} color={C.ink} r={5} label="means meet" />
        ) : (
          <>
            <Dot at={m0} color={C.ink} r={5} label="μ₀" />
            <Dot at={m1} color={C.ink} r={5} label="μ₁" />
          </>
        )}
      </Plane>
    </Figure>
  )
}
