import { useState } from 'react'
import { fmt, gaussianSampler, range, relu, type Vec } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Path, Plane, useFrame } from '@core/viz/Plane'

const DIMS = 24
const LATENTS = 16
const TRUE_CODE: Record<number, number> = { 2: 1.4, 7: 1, 11: 0.6 }

const DICTIONARY = (() => {
  const g = gaussianSampler(7)
  return range(LATENTS).map(() => {
    const d = range(DIMS).map(() => g())
    const n = Math.hypot(...d)
    return d.map((v) => v / n)
  })
})()

const decode = (f: number[]) => range(DIMS).map((j) => f.reduce((s, fi, i) => s + fi * DICTIONARY[i][j], 0))

const X = (() => {
  const g = gaussianSampler(3)
  return decode(range(LATENTS).map((i) => TRUE_CODE[i] ?? 0)).map((v) => v + 0.04 * g())
})()

const PRE = DICTIONARY.map((d) => d.reduce((s, dj, j) => s + dj * X[j], 0))
const NORM = X.reduce((s, v) => s + v * v, 0)

type Method = 'ReLU' | 'TopK' | 'JumpReLU'

const ACTIVATIONS: Record<Method, (p: number[], t: number) => number[]> = {
  ReLU: (p, t) => p.map((v) => relu(v - t)),
  JumpReLU: (p, t) => p.map((v) => (v > t ? v : 0)),
  TopK: (p, k) => {
    const cut = [...p].sort((a, b) => b - a)[Math.round(k) - 1]
    return p.map((v) => (v >= cut && v > 0 ? v : 0))
  },
}

const SWEEP: Record<Method, number[]> = {
  ReLU: range(41).map((i) => i * 0.03),
  JumpReLU: range(41).map((i) => i * 0.03),
  TopK: range(LATENTS).map((i) => i + 1),
}

const COLORS: Record<Method, string> = { ReLU: C.orange, TopK: C.blue, JumpReLU: C.aqua }

const TEX: Record<Method, string> = {
  ReLU: 'f_i = \\max(0,\\ p_i - \\theta)',
  TopK: 'f_i = p_i \\cdot \\mathbb{1}[p_i \\in \\text{top-}k(\\mathbf{p})]',
  JumpReLU: 'f_i = p_i \\cdot H(p_i - \\theta)',
}

function measure(method: Method, t: number) {
  const f = ACTIVATIONS[method](PRE, t)
  const xHat = decode(f)
  return { f, l0: f.filter((v) => v > 0).length, fvu: xHat.reduce((s, v, j) => s + (X[j] - v) ** 2, 0) / NORM }
}

const MAX_ERR = 1
const METHODS = ['ReLU', 'TopK', 'JumpReLU'] as const

function frontier(m: Method): Vec[] {
  const best = new Map<number, number>()
  for (const { l0, fvu } of SWEEP[m].map((s) => measure(m, s))) best.set(l0, Math.min(best.get(l0) ?? Infinity, fvu))
  return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([l0, fvu]) => [l0, Math.min(fvu, MAX_ERR)])
}

const CURVES = Object.fromEntries(METHODS.map((m) => [m, frontier(m)])) as Record<Method, Vec[]>

function Axes() {
  const { sx, sy } = useFrame()
  return (
    <g className="viz-text">
      {[0, 4, 8, 12, 16].map((t) => (
        <text key={t} x={sx(t)} y={sy(0) + 16} textAnchor="middle">
          {t}
        </text>
      ))}
      {[0.5, 1].map((t) => (
        <text key={t} x={sx(0) - 6} y={sy(t) + 4} textAnchor="end">
          {t}
        </text>
      ))}
      <text x={sx(16)} y={sy(0) - 8} textAnchor="end">
        active latents (L0)
      </text>
      <text x={sx(0.9)} y={sy(MAX_ERR) + 10}>
        FVU
      </text>
      {METHODS.map((m, i) => (
        <g key={m} transform={`translate(${sx(10.5)}, ${sy(MAX_ERR) + 12 + i * 18})`}>
          <line x1={0} x2={18} y1={-4} y2={-4} stroke={COLORS[m]} strokeWidth={3} strokeLinecap="round" />
          <text x={24} y={0}>
            {m}
          </text>
        </g>
      ))}
    </g>
  )
}

export function SAEVariantsViz() {
  const [method, setMethod] = useState<Method>('JumpReLU')
  const [theta, setTheta] = useState(0.3)
  const [k, setK] = useState(3)
  const t = method === 'TopK' ? k : theta
  const { f, l0, fvu } = measure(method, t)

  return (
    <Figure
      caption="Top: the encoder's raw score for each of 16 latents. The input was built from latents 2, 7 and 11 (blue, marked ●), plus noise. Middle: what survives the chosen activation function. Bottom: reconstruction error (FVU, lower is better) against the number of active latents; the big dot is your current setting. On one input TopK and JumpReLU keep the same latents, so their curves lie on top of each other."
      controls={
        <>
          <Segmented options={['ReLU', 'TopK', 'JumpReLU'] as const} value={method} onChange={setMethod} />
          <Formula>{TEX[method]}</Formula>
          {method === 'TopK' ? (
            <Slider label="k" value={k} onChange={setK} min={1} max={LATENTS} step={1} digits={0} color={COLORS.TopK} />
          ) : (
            <Slider label="\theta" value={theta} onChange={setTheta} min={0} max={1.2} step={0.03} digits={2} color={COLORS[method]} />
          )}
          <Readout label="L_0 = \|\mathbf{f}\|_0" value={l0} color={COLORS[method]} />
          <Readout
            label="\text{FVU} = \frac{\|\mathbf{x}-\hat{\mathbf{x}}\|^2}{\|\mathbf{x}\|^2}"
            value={fmt(fvu, 3)}
            color={COLORS[method]}
          />
          <Readout label="\text{true latents found}" value={`${Object.keys(TRUE_CODE).filter((i) => f[+i] > 0).length} / 3`} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          values={PRE}
          labels={range(LATENTS).map((i) => (TRUE_CODE[i] ? `●${i}` : `${i}`))}
          domain={[-1, 1.6]}
          color={(i) => (TRUE_CODE[i] ? C.blue : C.faint)}
          digits={1}
          width={640}
          height={170}
          title="Pre-activations p"
        />
        <Bars
          values={f}
          labels={range(LATENTS).map((i) => `${i}`)}
          domain={[0, 1.6]}
          color={COLORS[method]}
          digits={1}
          hideZeros
          width={640}
          height={150}
          title={`Latents after ${method}`}
        />
        <Plane x={[-1.2, 16.5]} y={[-0.12, MAX_ERR + 0.05]} width={640} height={220} grid={false}>
          <Axes />
          {METHODS.map((m) => (
            <Path key={m} points={CURVES[m]} color={COLORS[m]} width={m === method ? 3 : 1.5} opacity={m === method ? 1 : 0.45} />
          ))}
          <Dot at={[l0, Math.min(fvu, MAX_ERR)]} color={COLORS[method]} r={7} />
        </Plane>
      </div>
    </Figure>
  )
}
