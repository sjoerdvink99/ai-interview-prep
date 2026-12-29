import { useState } from 'react'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const REPLICAS = 4
const W = 460
const H = 200

type Policy = 'off' | 'round-robin' | 'prefix-aware'

const expectedCachedTurns = (turn: number) =>
  range(turn).reduce((sum, missed) => sum + (1 / REPLICAS) * (1 - 1 / REPLICAS) ** missed * (turn - missed), 0)

export function PrefixCacheViz() {
  const [system, setSystem] = useState(2000)
  const [perTurn, setPerTurn] = useState(300)
  const [turns, setTurns] = useState(10)
  const [policy, setPolicy] = useState<Policy>('prefix-aware')

  const cachedTurns = (turn: number) => (policy === 'prefix-aware' ? turn : policy === 'round-robin' ? expectedCachedTurns(turn) : 0)
  const systemHit = policy === 'off' ? 0 : 1
  const rows = range(turns).map((t) => {
    const prompt = system + (t + 1) * perTurn
    const cached = systemHit * system + cachedTurns(t) * perTurn
    return { prompt, cached, computed: prompt - cached }
  })
  const total = rows.reduce((s, r) => s + r.prompt, 0)
  const computed = rows.reduce((s, r) => s + r.computed, 0)
  const max = system + 20 * perTurn
  const slot = W / turns
  const y = (v: number) => H - 20 - (v / max) * (H - 30)

  return (
    <Figure
      caption={`One conversation, turn by turn. Each bar is the prompt the model must process at that turn: the system prompt plus the whole history plus the new message. Blue tokens go through prefill; orange tokens are found in the cache. The service runs ${REPLICAS} replicas, and each replica only has the cache of the requests it served. Round-robin is shown as an average with many other users, so each turn lands on a random replica and reuses the history up to the last turn served there.`}
      controls={
        <>
          <Segmented options={['off', 'round-robin', 'prefix-aware'] as const} value={policy} onChange={setPolicy} />
          <Slider
            label="\text{system prompt tokens}"
            value={system}
            onChange={setSystem}
            min={0}
            max={8000}
            step={250}
            digits={0}
            color={C.orange}
          />
          <Slider
            label="\text{tokens added per turn}"
            value={perTurn}
            onChange={setPerTurn}
            min={50}
            max={2000}
            step={50}
            digits={0}
            color={C.blue}
          />
          <Slider label="\text{turns}" value={turns} onChange={setTurns} min={1} max={20} step={1} digits={0} />
          <Divider />
          <Readout label="\text{prompt tokens}" value={total.toLocaleString()} />
          <Readout label="\text{prefilled tokens}" value={Math.round(computed).toLocaleString()} color={C.blue} />
          <Readout label="\text{cache hit rate}" value={`${Math.round((1 - computed / total) * 100)}%`} color={C.orange} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke={C.faint} />
        {rows.map((r, t) => {
          const [x, w] = [slot * t + slot * 0.15, slot * 0.7]
          return (
            <g key={t}>
              <rect x={x} y={y(r.cached)} width={w} height={y(0) - y(r.cached)} fill={C.orange} opacity={0.85} rx={2} />
              <rect x={x} y={y(r.prompt)} width={w} height={y(r.cached) - y(r.prompt)} fill={C.blue} rx={2} />
              {(turns <= 12 || t % 2 === 1) && (
                <text className="bar-label" x={x + w / 2} y={H - 4} textAnchor="middle">
                  {t + 1}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
