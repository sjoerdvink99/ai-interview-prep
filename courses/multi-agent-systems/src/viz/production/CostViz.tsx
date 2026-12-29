import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Label, Path, Plane, Segment } from '@core/viz/Plane'

const PREFIX = 8000
const OUTPUT = 400
const INPUT_PRICE = 3e-6
const OUTPUT_PRICE = 15e-6
const CACHED_RATIO = 0.1
const SMALL_RATIO = 0.2
const COMPACT_AT = 100000
const COMPACT_TO = 12000

function run(steps: number, growth: number, hit: number, routed: number, compact: boolean) {
  let context = PREFIX
  let warm = 0
  return range(steps).reduce(
    (acc, i) => {
      const cached = Math.min(warm, context)
      const plain = context * INPUT_PRICE + OUTPUT * OUTPUT_PRICE
      const withCache = (context - cached * hit * (1 - CACHED_RATIO)) * INPUT_PRICE + OUTPUT * OUTPUT_PRICE
      const withRouting = withCache * (1 - routed + routed * SMALL_RATIO)
      const last = acc[i]
      const point = {
        tokens: last.tokens + context,
        plain: last.plain + plain,
        cache: last.cache + withCache,
        routed: last.routed + withRouting,
      }
      warm = context
      context += growth
      if (compact && context > COMPACT_AT) [context, warm] = [PREFIX + COMPACT_TO, PREFIX]
      return [...acc, point]
    },
    [{ tokens: 0, plain: 0, cache: 0, routed: 0 }],
  )
}

export function CostViz() {
  const [steps, setSteps] = useState(40)
  const [growth, setGrowth] = useState(3000)
  const [hit, setHit] = useState(0.9)
  const [routed, setRouted] = useState(0.5)
  const [compact, setCompact] = useState(false)

  const series = run(steps, growth, hit, routed, compact)
  const last = series[steps]
  const top = Math.max(last.plain, 0.01) * 1.1
  const ticks = range(5).map((k) => (top / 1.1) * (k / 4))
  const line = (key: 'plain' | 'cache' | 'routed') => series.map((p, i) => [i, p[key]] as [number, number])

  return (
    <Figure
      caption="Cumulative cost of one agent run. Every step re-sends the whole conversation: an 8k-token prefix of instructions and tools, plus everything added so far. Without caching, cost grows with the square of the number of steps. Caching bills the repeated prefix at a tenth of the input price; routing sends a share of steps to a model at a fifth of the price, and assumes that the hit rate stays the same. Prices are illustrative: $3 per million input tokens, $15 per million output tokens."
      controls={
        <>
          <Slider label="\text{steps } S" value={steps} onChange={setSteps} min={5} max={100} step={1} digits={0} />
          <Slider label="\text{tokens added per step } g" value={growth} onChange={setGrowth} min={500} max={8000} step={250} digits={0} />
          <Slider label="\text{cache hit rate } h" value={hit} onChange={setHit} min={0} max={1} step={0.05} digits={2} color={C.aqua} />
          <Slider
            label="\text{routed to small model}"
            value={routed}
            onChange={setRouted}
            min={0}
            max={0.9}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Toggle label="Compact context above 100k tokens" checked={compact} onChange={setCompact} />
          <Divider />
          <Readout label="\text{no optimization}" value={`$${fmt(last.plain)}`} color={C.amber} />
          <Readout label="\text{+ caching}" value={`$${fmt(last.cache)}`} color={C.aqua} />
          <Readout label="\text{+ routing}" value={`$${fmt(last.routed)}`} color={C.violet} />
          <Readout label="\text{saved}" value={`${Math.round((1 - last.routed / last.plain) * 100)}%`} />
          <Readout label="\text{input tokens sent}" value={`${fmt(last.tokens / 1e6, 2)}M`} />
        </>
      }
    >
      <Plane x={[-steps * 0.12, steps * 1.04]} y={[-top * 0.08, top]} width={440} height={280} grid={false} axes={false}>
        {ticks.map((v) => (
          <g key={v}>
            <Segment from={[0, v]} to={[steps, v]} color="var(--grid)" width={1} dashed={false} />
            <Label at={[-steps * 0.02, v]} dy={4} anchor="end" color={C.muted} plain>
              {`$${v < 1 ? v.toFixed(2) : v.toFixed(1)}`}
            </Label>
          </g>
        ))}
        <Path points={line('plain')} color={C.amber} width={3} />
        <Path points={line('cache')} color={C.aqua} width={3} />
        <Path points={line('routed')} color={C.violet} width={3} />
        <Label at={[steps, -top * 0.06]} anchor="end" color={C.muted} plain>
          {`step ${steps}`}
        </Label>
        <Label at={[0, -top * 0.06]} anchor="start" color={C.muted} plain>
          step 0
        </Label>
      </Plane>
    </Figure>
  )
}
