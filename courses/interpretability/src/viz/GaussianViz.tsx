import { useState } from 'react'
import { fmt, linspace } from '@core/lib/math'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const [WIDTH, HEIGHT, PAD] = [460, 260, 24]
const [X0, X1, YMAX] = [-6, 6, 0.85]
const sx = (x: number) => ((x - X0) / (X1 - X0)) * WIDTH
const sy = (y: number) => HEIGHT - PAD - (y / YMAX) * (HEIGHT - 2 * PAD)
const pdf = (x: number, mu: number, sigma: number) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI))

function curve(mu: number, sigma: number, from = X0, to = X1, closed = false) {
  const pts = linspace(from, to, 160).map((x) => `${sx(x).toFixed(1)},${sy(pdf(x, mu, sigma)).toFixed(1)}`)
  return closed ? `M${sx(from)},${sy(0)}L${pts.join('L')}L${sx(to)},${sy(0)}Z` : `M${pts.join('L')}`
}

export function GaussianViz() {
  const [mu, setMu] = useState(1)
  const [sigma, setSigma] = useState(1.5)
  const clampX = (x: number) => Math.max(X0, Math.min(X1, x))

  return (
    <Figure
      caption="The solid curve is your Gaussian; the dashed curve is the standard normal N(0, 1) for reference. The dark band holds about 68% of the probability (±1σ), the light band about 95% (±2σ)."
      controls={
        <>
          <Slider label="\mu\ \text{(center)}" value={mu} onChange={setMu} min={-3} max={3} color={C.orange} />
          <Slider label="\sigma\ \text{(width)}" value={sigma} onChange={setSigma} min={0.5} max={3} color={C.aqua} />
          <Formula>{'p(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}\\, e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}'}</Formula>
          <Readout label="\sigma^2\ \text{(variance)}" value={fmt(sigma * sigma)} />
          <Readout label="p(\mu)\ \text{(peak height)}" value={fmt(pdf(mu, mu, sigma), 3)} color={C.blue} />
          <Readout label="\text{area within } \pm 1\sigma" value="68.3%" />
          <Readout label="\text{area within } \pm 2\sigma" value="95.4%" />
        </>
      }
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <path d={curve(mu, sigma, clampX(mu - 2 * sigma), clampX(mu + 2 * sigma), true)} fill={C.blue} opacity={0.12} />
        <path d={curve(mu, sigma, clampX(mu - sigma), clampX(mu + sigma), true)} fill={C.blue} opacity={0.22} />
        <line x1={0} x2={WIDTH} y1={sy(0)} y2={sy(0)} stroke={C.faint} />
        {linspace(X0, X1, 13).map((x) => (
          <text key={x} className="viz-text" x={sx(x)} y={HEIGHT - 6} textAnchor="middle">
            {x}
          </text>
        ))}
        <path d={curve(0, 1)} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray="5 5" />
        <path d={curve(mu, sigma)} fill="none" stroke={C.blue} strokeWidth={3} />
        <line x1={sx(mu)} x2={sx(mu)} y1={sy(0)} y2={sy(pdf(mu, mu, sigma))} stroke={C.orange} strokeWidth={2} />
        <text className="viz-label" x={sx(mu)} y={sy(pdf(mu, mu, sigma)) - 10} textAnchor="middle" fill={C.orange}>
          μ
        </text>
        <line
          x1={sx(mu)}
          x2={sx(mu + sigma)}
          y1={sy(pdf(mu + sigma, mu, sigma))}
          y2={sy(pdf(mu + sigma, mu, sigma))}
          stroke={C.aqua}
          strokeWidth={2}
        />
        <text className="viz-label" x={sx(mu + sigma / 2)} y={sy(pdf(mu + sigma, mu, sigma)) - 8} textAnchor="middle" fill={C.aqua}>
          σ
        </text>
      </svg>
    </Figure>
  )
}
