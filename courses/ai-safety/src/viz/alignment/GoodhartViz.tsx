import { useMemo, useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const TRIALS = 200
const MAX_LOG = 11
const Y = [-0.5, 4] as [number, number]

type Tail = 'light-tailed' | 'heavy-tailed'

const rng = (seed: number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const normal = (r: () => number) => Math.sqrt(-2 * Math.log(Math.max(r(), 1e-12))) * Math.cos(2 * Math.PI * r())

function simulate(tail: Tail, sigma: number) {
  const r = rng(12345)
  const n = 2 ** MAX_LOG
  const proxy = Array.from({ length: MAX_LOG + 1 }, () => 0)
  const truth = Array.from({ length: MAX_LOG + 1 }, () => 0)
  for (let trial = 0; trial < TRIALS; trial++) {
    let bestProxy = -Infinity
    let bestTrue = 0
    let next = 1
    let k = 0
    for (let i = 1; i <= n; i++) {
      const t = normal(r)
      const z = normal(r)
      const e = tail === 'light-tailed' ? z : z / Math.sqrt(Math.max(-Math.log(Math.max(r(), 1e-12)), 1e-12))
      const p = t + sigma * e
      if (p > bestProxy) {
        bestProxy = p
        bestTrue = t
      }
      if (i === next) {
        proxy[k] += bestProxy / TRIALS
        truth[k] += bestTrue / TRIALS
        k++
        next *= 2
      }
    }
  }
  return { proxy, truth }
}

export function GoodhartViz() {
  const [tail, setTail] = useState<Tail>('heavy-tailed')
  const [sigma, setSigma] = useState(1)
  const [logN, setLogN] = useState(6)
  const { proxy, truth } = useMemo(() => simulate(tail, sigma), [tail, sigma])
  const clip = (v: number) => Math.max(Y[0], Math.min(Y[1], v))
  const peak = truth.indexOf(Math.max(...truth))

  return (
    <Figure
      caption="Generate n candidates (answers, policies, plans). Each has a true value we care about and a proxy score we can measure: the true value plus error. Pick the one with the best proxy. Amber is the average proxy score of the winner, blue its average true value, over 200 seeded simulations. With light-tailed error, optimizing the proxy keeps helping, just less than the proxy claims. With heavy-tailed error, the winners are increasingly the candidates whose error is huge, and true value falls back toward zero."
      controls={
        <>
          <Formula>
            {'\\text{proxy} = \\text{true} + \\sigma \\cdot \\varepsilon, \\quad \\text{pick } \\arg\\max_{i \\le n} \\text{proxy}_i'}
          </Formula>
          <Segmented options={['light-tailed', 'heavy-tailed'] as Tail[]} value={tail} onChange={setTail} />
          <Slider
            label="\sigma\ \text{(error scale)}"
            value={sigma}
            onChange={setSigma}
            min={0.1}
            max={2}
            step={0.05}
            digits={2}
            color={C.rose}
          />
          <Slider
            label="\log_2 n\ \text{(optimization pressure)}"
            value={logN}
            onChange={setLogN}
            min={0}
            max={MAX_LOG}
            step={1}
            digits={0}
          />
          <Divider />
          <Readout label="n" value={(2 ** logN).toLocaleString()} />
          <Readout label="E[\text{proxy of winner}]" value={fmt(proxy[logN], 2)} color={C.amber} />
          <Readout label="E[\text{true of winner}]" value={fmt(truth[logN], 2)} color={C.blue} />
          <Readout label="overstatement" value={fmt(proxy[logN] - truth[logN], 2)} color={C.rose} />
          <Readout label="\text{best } n \text{ for true value}" value={(2 ** peak).toLocaleString()} />
        </>
      }
    >
      <Plane x={[0, MAX_LOG]} y={Y} width={460} height={300} grid={false}>
        <Segment from={[0, 0]} to={[MAX_LOG, 0]} color={C.faint} width={1} />
        {range(MAX_LOG + 1)
          .filter((k) => k % 2 === 1 || k === 0)
          .map((k) => (
            <Label key={k} at={[k, Y[0]]} dy={14} anchor={k === 0 ? 'start' : k === MAX_LOG ? 'end' : 'middle'} color={C.muted} plain>
              {`n=${(2 ** k).toLocaleString()}`}
            </Label>
          ))}
        {[1, 2, 3].map((v) => (
          <Label key={v} at={[0, v]} dy={-4} anchor="start" color={C.muted} plain>
            {`${v}`}
          </Label>
        ))}
        <Path points={proxy.map((v, k) => [k, v] as [number, number])} color={C.amber} width={3} />
        <Path points={truth.map((v, k) => [k, v] as [number, number])} color={C.blue} width={3} />
        <Segment from={[logN, clip(truth[logN])]} to={[logN, clip(proxy[logN])]} color={C.rose} width={2} />
        {proxy[logN] <= Y[1] ? (
          <Dot at={[logN, proxy[logN]]} color={C.amber} r={6} />
        ) : (
          <Label at={[logN, Y[1]]} dy={34} anchor={logN > MAX_LOG / 2 ? 'end' : 'start'} color={C.amber} plain>
            {`↑ off the chart at ${fmt(proxy[logN], 1)}`}
          </Label>
        )}
        <Dot at={[logN, clip(truth[logN])]} color={C.blue} r={6} />
        <Label at={[MAX_LOG, Y[1]]} dy={16} anchor="end" color={C.muted} plain>
          amber: proxy score · blue: true value
        </Label>
      </Plane>
    </Figure>
  )
}
