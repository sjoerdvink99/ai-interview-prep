import { useMemo, useState } from 'react'
import { fmt, range, seeded } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const REPLICAS = 4
const REQUESTS = 400
const PREFIX = 2000
const SUFFIX = 200
const SLACK = 3
const W = 460
const COL = W / REPLICAS
const SLOT = 22
const STRIP = 50

const POLICIES = ['round-robin', 'least-loaded', 'prefix-aware'] as const
type Policy = (typeof POLICIES)[number]

const rand = seeded(17)
const draws = range(REQUESTS).map(() => [rand(), rand()])

function simulate(policy: Policy, prefixes: number, slots: number, skew: number) {
  const weights = range(prefixes).map((k) => 1 / (k + 1) ** skew)
  const total = weights.reduce((s, w) => s + w, 0)
  const pick = (u: number) => {
    let acc = 0
    return weights.findIndex((w) => (acc += w / total) >= u)
  }
  const caches: number[][] = range(REPLICAS).map(() => [])
  const active: number[][] = range(REPLICAS).map(() => [])
  const served = range(REPLICAS).map(() => 0)
  const log: { replica: number; hit: boolean }[] = []
  draws.forEach(([u, v], t) => {
    active.forEach((a, r) => (active[r] = a.filter((end) => end > t)))
    const prefix = Math.max(0, pick(u))
    const load = active.map((a) => a.length)
    const least = load.indexOf(Math.min(...load))
    const holders = range(REPLICAS).filter((r) => caches[r].includes(prefix))
    const warm = holders.sort((a, b) => load[a] - load[b])[0]
    const replica =
      policy === 'round-robin'
        ? t % REPLICAS
        : policy === 'least-loaded'
          ? least
          : warm !== undefined && load[warm] <= load[least] + SLACK
            ? warm
            : least
    const hit = caches[replica].includes(prefix)
    caches[replica] = [prefix, ...caches[replica].filter((p) => p !== prefix)].slice(0, slots)
    active[replica].push(t + 4 + Math.floor(v * 10))
    served[replica]++
    log.push({ replica, hit })
  })
  return { caches, served, log }
}

export function RouterViz() {
  const [policy, setPolicy] = useState<Policy>('round-robin')
  const [prefixes, setPrefixes] = useState(12)
  const [slots, setSlots] = useState(4)
  const [skew, setSkew] = useState(1)

  const { caches, served, log } = useMemo(() => simulate(policy, prefixes, slots, skew), [policy, prefixes, slots, skew])
  const hits = log.filter((l) => l.hit).length
  const saved = (hits * PREFIX) / (REQUESTS * (PREFIX + SUFFIX))
  const imbalance = Math.max(...served) / (REQUESTS / REPLICAS)
  const recent = log.slice(-40)
  const barMax = Math.max(...served)
  const height = 70 + slots * (SLOT + 4) + 40 + STRIP

  return (
    <Figure
      caption="400 chat requests over 4 replicas. Each request starts with one of several shared prefixes (system prompts or conversation histories), the most popular ones far more common. Each replica caches the KV of a few recent prefixes (orange slots, numbered by prefix). The bars show how many requests each replica served; the strip at the bottom shows the last 40 requests as cache hits (orange) or misses (grey). Prefix-aware routing sends a request to a replica that already holds its prefix, unless that replica is much busier than the least-loaded one."
      controls={
        <>
          <Segmented options={POLICIES} value={policy} onChange={setPolicy} />
          <Slider label="\text{distinct prefixes}" value={prefixes} onChange={setPrefixes} min={2} max={40} step={1} digits={0} />
          <Slider
            label="\text{cache slots per replica}"
            value={slots}
            onChange={setSlots}
            min={1}
            max={8}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Slider label="\text{popularity skew}" value={skew} onChange={setSkew} min={0} max={2} step={0.1} />
          <Divider />
          <Readout label="\text{cache hit rate}" value={`${Math.round((hits / REQUESTS) * 100)}%`} color={C.orange} />
          <Readout label="\text{prefill tokens saved}" value={`${Math.round(saved * 100)}%`} color={C.blue} />
          <Readout label="\text{busiest / average}" value={fmt(imbalance)} color={imbalance > 1.25 ? C.rose : undefined} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        {range(REPLICAS).map((r) => {
          const cx = COL * (r + 0.5)
          return (
            <g key={r}>
              <text className="viz-word" x={cx} y={12} textAnchor="middle" fill={C.ink}>
                {`replica ${r + 1}`}
              </text>
              <rect x={cx - 30} y={22} width={60} height={14} rx={3} fill={C.faint} opacity={0.4} />
              <rect x={cx - 30} y={22} width={(60 * served[r]) / barMax} height={14} rx={3} fill={C.blue} />
              <text className="bar-value" x={cx} y={52} textAnchor="middle">
                {`${served[r]} req`}
              </text>
              {range(slots).map((k) => {
                const prefix = caches[r][k]
                const y = 64 + k * (SLOT + 4)
                return (
                  <g key={k}>
                    <rect
                      x={cx - SLOT}
                      y={y}
                      width={SLOT * 2}
                      height={SLOT}
                      rx={4}
                      fill={prefix === undefined ? 'none' : C.orange}
                      stroke={C.faint}
                      opacity={prefix === undefined ? 1 : 0.85}
                    />
                    {prefix !== undefined && (
                      <text className="bar-value" x={cx} y={y + 15} textAnchor="middle" fill={C.ink}>
                        {`P${prefix + 1}`}
                      </text>
                    )}
                  </g>
                )
              })}
            </g>
          )
        })}
        {recent.map((l, k) => {
          const size = W / recent.length
          const y = height - STRIP + 4
          return (
            <g key={k}>
              <rect x={k * size + 1} y={y} width={size - 2} height={18} rx={2} fill={l.hit ? C.orange : C.faint} />
              <text className="bar-label" x={k * size + size / 2} y={y + 34} textAnchor="middle" fontSize={9}>
                {l.replica + 1}
              </text>
            </g>
          )
        })}
        <text className="viz-text" x={0} y={height - STRIP - 6}>
          last 40 requests (number = replica)
        </text>
      </svg>
    </Figure>
  )
}
