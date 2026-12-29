import { useMemo, useState } from 'react'
import { range, seeded } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Policy = 'fixed' | 'exponential' | 'jitter'

const POLICIES: { value: Policy; label: string }[] = [
  { value: 'fixed', label: 'Fixed' },
  { value: 'exponential', label: 'Exponential' },
  { value: 'jitter', label: '+ Jitter' },
]

const DELAY: Record<Policy, string> = {
  fixed: '\\text{delay}_k = b',
  exponential: '\\text{delay}_k = \\min(c,\\ b\\cdot 2^{k})',
  jitter: '\\text{delay}_k = \\mathrm{rand}(0,\\ \\min(c,\\ b\\cdot 2^{k}))',
}

const HORIZON = 60
const CAPACITY = 40
const BASE = 1
const CAP = 8
const MAX_ATTEMPTS = 12
const W = 460
const H = 220
const TOP = 16
const BOTTOM = 22

function simulate(policy: Policy, clients: number, outage: number) {
  const rand = seeded(clients * 31 + outage)
  const delay = (k: number) => {
    const d = policy === 'fixed' ? BASE : Math.min(CAP, BASE * 2 ** k)
    return policy === 'jitter' ? rand() * d : d
  }
  const pending = range(clients).map(() => ({ t: rand(), k: 0 }))
  const load = range(HORIZON).map(() => 0)
  let served = 0
  let dropped = 0
  let attempts = 0
  let done = HORIZON
  for (let s = 0; s < HORIZON; s++) {
    const now = pending.filter((r) => Math.floor(r.t) === s).sort((a, b) => a.t - b.t)
    load[s] = now.length
    attempts += now.length
    now.forEach((r, i) => {
      if (s >= outage && i < CAPACITY) {
        served++
        r.t = Infinity
      } else if (r.k + 1 >= MAX_ATTEMPTS) {
        dropped++
        r.t = Infinity
      } else {
        r.t = Math.max(s + 1, r.t + delay(r.k))
        r.k++
      }
    })
    if (served + dropped === clients && done === HORIZON) done = s + 1
  }
  return { load, served, dropped, attempts, done }
}

export function BackoffViz() {
  const [policy, setPolicy] = useState<Policy>('exponential')
  const [clients, setClients] = useState(300)
  const [outage, setOutage] = useState(10)

  const run = useMemo(() => simulate(policy, clients, outage), [policy, clients, outage])
  const peak = Math.max(...run.load.slice(outage))
  const top = Math.max(clients, CAPACITY * 2)
  const slot = W / HORIZON
  const y = (v: number) => TOP + (1 - Math.min(v, top) / top) * (H - TOP - BOTTOM)

  return (
    <Figure
      caption="Every client sends one request at time 0, during an outage. Failed requests are retried. After the outage the service can handle 40 requests per second; anything above the dashed line fails and is retried too. Fixed delays hammer the service; exponential backoff without jitter keeps every client in lockstep, so retries arrive as synchronized spikes; jitter spreads them out so the service drains the queue at full capacity."
      controls={
        <>
          <Formula>{DELAY[policy]}</Formula>
          <Segmented options={POLICIES} value={policy} onChange={setPolicy} />
          <Slider label="\text{clients}" value={clients} onChange={setClients} min={50} max={600} step={10} digits={0} color={C.blue} />
          <Slider label="\text{outage (s)}" value={outage} onChange={setOutage} min={2} max={20} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="\text{peak after recovery}" value={peak} color={C.blue} />
          <Readout label="\text{total attempts}" value={run.attempts} />
          <Readout label="\text{served}" value={`${run.served} / ${clients}`} color={C.aqua} />
          <Readout label="\text{gave up}" value={run.dropped} color={C.rose} />
          <Readout label="\text{all settled at}" value={run.done < HORIZON ? `${run.done} s` : `> ${HORIZON} s`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <rect x={0} y={TOP} width={outage * slot} height={H - TOP - BOTTOM} fill={C.rose} fillOpacity={0.08} />
        <text className="viz-text" x={4} y={TOP + 12}>
          outage
        </text>
        {run.load.map((v, s) => (
          <g key={s}>
            <rect
              x={s * slot + 1}
              y={y(v)}
              width={slot - 2}
              height={y(0) - y(v)}
              rx={1.5}
              fill={C.blue}
              fillOpacity={s < outage ? 0.4 : 0.85}
            />
            {v > top && <circle cx={(s + 0.5) * slot} cy={TOP - 6} r={2.5} fill={C.blue} />}
          </g>
        ))}
        <line x1={outage * slot} x2={W} y1={y(CAPACITY)} y2={y(CAPACITY)} stroke={C.ink} strokeDasharray="5 4" />
        <text className="viz-text" x={W - 4} y={y(CAPACITY) - 5} textAnchor="end">
          capacity 40/s
        </text>
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke={C.faint} />
        {range(7).map((k) => (
          <text key={k} className="viz-text" x={Math.min(W - 10, k * 10 * slot)} y={H - 6} textAnchor="middle">
            {`${k * 10}s`}
          </text>
        ))}
      </svg>
    </Figure>
  )
}
