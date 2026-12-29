import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Path, Plane, Segment } from '@core/viz/Plane'

const SYSTEM = 8000
const WINDOW = 200000
const COMPACT_AT = 0.6 * WINDOW
const SUMMARY = 10000
const OUTPUT = 300
const RETRIES = 2
const PRICE = { input: 3, cached: 0.3, output: 15 }
const W = 460

const stepSuccess = (p: number, catchRate: number) => p * range(RETRIES + 1).reduce((s, i) => s + ((1 - p) * catchRate) ** i, 0)

function contexts(steps: number, growth: number, compact: boolean) {
  const out: { size: number; fresh: number }[] = []
  let size = SYSTEM
  let fresh = SYSTEM
  for (let t = 0; t < steps; t++) {
    out.push({ size, fresh })
    size += growth
    fresh = growth
    if (compact && size > COMPACT_AT) [size, fresh] = [SYSTEM + SUMMARY, SYSTEM + SUMMARY]
  }
  return out
}

export function CodingAgentViz() {
  const [p, setP] = useState(0.98)
  const [steps, setSteps] = useState(50)
  const [growth, setGrowth] = useState(1500)
  const [verify, setVerify] = useState(true)
  const [catchRate, setCatchRate] = useState(0.9)
  const [compact, setCompact] = useState(true)
  const [cache, setCache] = useState(true)

  const s = verify ? stepSuccess(p, catchRate) : p
  const success = s ** steps
  const ctx = contexts(steps, growth, compact)
  const overflow = ctx.some((c) => c.size > WINDOW)
  const input = ctx.reduce((a, c) => a + c.size, 0)
  const fresh = ctx.reduce((a, c) => a + c.fresh, 0)
  const cost = cache ? (fresh * PRICE.input + (input - fresh) * PRICE.cached) / 1e6 : (input * PRICE.input) / 1e6
  const total = cost + (steps * OUTPUT * PRICE.output) / 1e6
  const curve = (rate: number) => range(101).map((n) => [n, rate ** n] as [number, number])

  return (
    <Figure
      caption={`Top: chance the whole task succeeds after n steps, without verification (rose) and with tests after each step that catch a share of errors and allow up to ${RETRIES} retries (blue). Bottom: tokens in the context at each step, against a ${WINDOW / 1000}k window (dashed). Prices assumed: $3 per million input tokens, $0.30 for cached input, $15 per million output tokens, ${OUTPUT} output tokens per step.`}
      controls={
        <>
          <Slider label="p \text{ (step success)}" value={p} onChange={setP} min={0.8} max={0.999} step={0.001} digits={3} color={C.aqua} />
          <Slider label="n \text{ (steps)}" value={steps} onChange={setSteps} min={5} max={100} step={1} digits={0} />
          <Slider
            label="\text{tokens added per step}"
            value={growth}
            onChange={setGrowth}
            min={500}
            max={6000}
            step={250}
            digits={0}
            color={C.orange}
          />
          <Toggle label="Run tests after each step" checked={verify} onChange={setVerify} />
          {verify && (
            <Slider
              label="\text{share of errors caught}"
              value={catchRate}
              onChange={setCatchRate}
              min={0}
              max={1}
              step={0.05}
              digits={2}
              color={C.blue}
            />
          )}
          <Toggle label="Compact context at 60% of window" checked={compact} onChange={setCompact} />
          <Toggle label="Prompt caching" checked={cache} onChange={setCache} />
          <Divider />
          <Readout label="\text{task success}" value={`${fmt(success * 100, 1)}%`} color={success > 0.8 ? C.blue : C.rose} />
          <Readout label="\text{input tokens}" value={`${fmt(input / 1e6, 2)}M`} color={C.orange} />
          <Readout label="\text{cost per attempt}" value={`$${fmt(total, 2)}`} color={C.amber} />
          <Readout label="\text{cost per success}" value={success > 0.001 ? `$${fmt(total / success, 2)}` : '—'} color={C.amber} />
          {overflow && <Readout label="\text{context overflow}" value="yes" color={C.rose} />}
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[0, 100]} y={[0, 1]} width={W} height={150} grid={false} axes={false}>
          <Segment from={[0, 0]} to={[100, 0]} color={C.faint} dashed={false} />
          <Path points={curve(p)} color={C.rose} width={2.5} />
          {verify && <Path points={curve(stepSuccess(p, catchRate))} color={C.blue} width={2.5} />}
          <Dot at={[steps, success]} color={verify ? C.blue : C.rose} r={6} />
        </Plane>
        <svg viewBox={`0 0 ${W} 110`}>
          <line x1={0} x2={W} y1={10} y2={10} stroke={C.ink} strokeDasharray="4 4" />
          {ctx.map((c, t) => {
            const h = (Math.min(c.size, WINDOW * 1.08) / WINDOW) * 100
            return (
              <rect
                key={t}
                x={(t * W) / steps + 0.5}
                y={110 - h}
                width={Math.max(1, W / steps - 1)}
                height={h}
                fill={c.size > WINDOW ? C.rose : C.orange}
                opacity={0.85}
              />
            )
          })}
        </svg>
      </div>
    </Figure>
  )
}
