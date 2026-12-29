import { useState } from 'react'
import { fmt, linspace, type Vec } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

type Family = 'thin' | 'lognormal' | 'power law'

const X: [number, number] = [-4, 0]
const XS = linspace(X[0], X[1], 161)

const erf = (x: number) => {
  const s = Math.sign(x)
  const a = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * a)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)
  return s * y
}
const cdf = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2))
const quantile = (p: number) => {
  let [lo, hi] = [-9, 9]
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (cdf(mid) < p) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

const share = (family: Family, p: number, sigma: number, alpha: number) => {
  if (p >= 1) return 1
  if (family === 'thin') return p * (1 - Math.log(p))
  if (family === 'lognormal') return cdf(sigma - quantile(1 - p))
  return p ** (1 - 1 / alpha)
}

const meanOverMedian = (family: Family, sigma: number, alpha: number) =>
  family === 'thin' ? 1 / Math.LN2 : family === 'lognormal' ? Math.exp((sigma * sigma) / 2) : alpha / ((alpha - 1) * 2 ** (1 / alpha))

const pct = (v: number) => (v < 0.1 ? `${fmt(v * 100, 1)}%` : `${Math.round(v * 100)}%`)
const pctOf = (logP: number) => {
  const v = 10 ** logP * 100
  return v < 1 ? `${fmt(v, v < 0.1 ? 2 : 1)}%` : `${Math.round(v)}%`
}

export function HeavyTailViz() {
  const [family, setFamily] = useState<Family>('power law')
  const [sigma, setSigma] = useState(2)
  const [alpha, setAlpha] = useState(1.2)
  const [logP, setLogP] = useState(-2)

  const curve = (f: Family): Vec[] => XS.map((x) => [x, share(f, 10 ** x, sigma, alpha)])
  const s = share(family, 10 ** logP, sigma, alpha)
  const s1 = share(family, 0.01, sigma, alpha)
  const others = (['thin', 'lognormal', 'power law'] as Family[]).filter((f) => f !== family)

  return (
    <Figure
      caption="Sort all harmful events from worst to mildest. The curve shows what share of the total harm comes from the worst fraction of events (across, log scale). The dashed line is the case where every event does equal harm. For a thin-tailed distribution (exponential), the worst 1% of events carry about 6% of the harm. For a heavy-tailed one, a handful of extreme events can carry most of it. Grey curves show the other families at the current settings. The distributions are textbook shapes, not fitted to AI data."
      controls={
        <>
          <Formula>
            {family === 'power law'
              ? '\\text{share}(p) = p^{\\,1 - 1/\\alpha}'
              : family === 'thin'
                ? '\\text{share}(p) = p\\,(1 - \\ln p)'
                : '\\text{share}(p) = \\Phi\\big(\\sigma - \\Phi^{-1}(1-p)\\big)'}
          </Formula>
          <Segmented options={['thin', 'lognormal', 'power law'] as Family[]} value={family} onChange={setFamily} />
          <Slider
            label="\sigma\ \text{(lognormal spread)}"
            value={sigma}
            onChange={setSigma}
            min={0.25}
            max={3}
            step={0.05}
            digits={2}
            color={family === 'lognormal' ? C.rose : C.muted}
          />
          <Slider
            label="\alpha\ \text{(power-law tail index)}"
            value={alpha}
            onChange={setAlpha}
            min={1.05}
            max={4}
            step={0.05}
            digits={2}
            color={family === 'power law' ? C.rose : C.muted}
          />
          <Slider
            label="\log_{10} p\ \text{(worst fraction)}"
            value={logP}
            onChange={setLogP}
            min={-4}
            max={-0.3}
            step={0.05}
            digits={2}
            color={C.amber}
          />
          <Divider />
          <Readout label="p" value={pctOf(logP)} color={C.amber} />
          <Readout label="\text{harm from worst } p" value={pct(s)} color={C.rose} />
          <Readout label="harm from worst 1%" value={pct(s1)} />
          <Readout label="\text{mean} / \text{median}" value={`${fmt(meanOverMedian(family, sigma, alpha), 1)}×`} />
        </>
      }
    >
      <Plane x={X} y={[-0.08, 1.05]} width={460} height={320} grid={false} axes={false}>
        {[0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <Segment from={[X[0], v]} to={[X[1], v]} color={C.faint} width={0.75} />
            <Label at={[X[0], v]} dy={-4} anchor="start" color={C.muted} plain>
              {`${v * 100}%`}
            </Label>
          </g>
        ))}
        <Segment from={[X[0], 0]} to={[X[1], 0]} color={C.faint} width={1} dashed={false} />
        {[-4, -3, -2, -1, 0].map((k) => (
          <Label key={k} at={[k, -0.08]} dy={-4} anchor={k === X[0] ? 'start' : k === X[1] ? 'end' : 'middle'} color={C.muted} plain>
            {['0.01%', '0.1%', '1%', '10%', '100%'][k + 4]}
          </Label>
        ))}
        <Path points={XS.map((x) => [x, 10 ** x] as Vec)} color={C.muted} width={1.5} dashed />
        {others.map((f) => (
          <Path key={f} points={curve(f)} color={C.muted} width={1.5} opacity={0.6} />
        ))}
        <Path points={curve(family)} color={C.rose} width={3} />
        <Segment from={[logP, 0]} to={[logP, s]} color={C.amber} width={2} />
        <Segment from={[X[0], s]} to={[logP, s]} color={C.amber} width={1} />
        <Dot at={[logP, s]} color={C.rose} r={6} label={logP < -1.2 ? `worst ${pctOf(logP)} → ${pct(s)} of harm` : undefined} />
      </Plane>
    </Figure>
  )
}
