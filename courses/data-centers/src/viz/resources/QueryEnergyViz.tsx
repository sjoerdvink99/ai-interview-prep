import { useState } from 'react'
import { GEMINI_PROMPT, HGX_H100 } from '../../lib/facility'
import { fmt } from '@core/lib/math'
import { answerWh, joulesPerToken } from '../../lib/resources'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 360
const ROW = 38
const LEFT = 6
const PLOT = 290
const [LOW, HIGH] = [-2, 3]
const PHONE_WH = 15

const EVERYDAY = [
  { label: 'One Gemini text prompt (2025)', wh: GEMINI_PROMPT.wh },
  { label: 'LED lamp of 10 W for 1 minute', wh: 10 / 60 },
  { label: 'Laptop for 1 hour', wh: 50 },
  { label: 'Full phone charge', wh: PHONE_WH },
  { label: 'Boiling 1 liter of water', wh: 100 },
]

const DECADES = Array.from({ length: HIGH - LOW + 1 }, (_, i) => 10 ** (LOW + i))
const x = (wh: number) => LEFT + (Math.max(0, Math.min(HIGH - LOW, Math.log10(wh) - LOW)) / (HIGH - LOW)) * PLOT
const fmtWh = (wh: number) => `${fmt(wh, wh < 0.1 ? 3 : wh < 1 ? 2 : wh < 10 ? 1 : 0)} Wh`

export function QueryEnergyViz() {
  const [kw, setKw] = useState(HGX_H100.itKW)
  const [tokensPerSecond, setTokensPerSecond] = useState(10000)
  const [tokens, setTokens] = useState(500)
  const [pue, setPue] = useState(1.2)

  const wh = answerWh(kw, pue, tokensPerSecond, tokens)
  const rows = [{ label: 'Your answer', wh, mine: true }, ...EVERYDAY.map((e) => ({ ...e, mine: false }))].sort((a, b) => a.wh - b.wh)
  const height = rows.length * ROW + 26

  return (
    <Figure
      caption="Energy in watt-hours. Every vertical line is ten times the one before it."
      controls={
        <>
          <Slider label="server power (kW)" value={kw} onChange={setKw} min={1} max={130} step={0.1} digits={1} color={C.amber} />
          <Slider
            label="tokens per second, all users"
            value={tokensPerSecond}
            onChange={setTokensPerSecond}
            min={200}
            max={40000}
            step={100}
            digits={0}
            color={C.violet}
          />
          <Slider label="tokens in the answer" value={tokens} onChange={setTokens} min={50} max={20000} step={50} digits={0} />
          <Slider label="PUE of the building" value={pue} onChange={setPue} min={1} max={2} step={0.01} digits={2} />
          <Divider />
          <Readout label="joules per token" value={fmt(joulesPerToken(kw, pue, tokensPerSecond), 2)} />
          <Readout label="your answer" value={fmtWh(wh)} color={C.amber} />
          <Readout label="answers per phone charge" value={Math.round(PHONE_WH / wh).toLocaleString('en-US')} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`Your answer uses ${fmtWh(wh)}, next to everyday uses of electricity`}>
        {DECADES.map((d) => (
          <g key={d}>
            <line x1={x(d)} x2={x(d)} y1={4} y2={height - 20} stroke={C.faint} opacity={0.6} />
            <text className="viz-text" x={x(d)} y={height - 5} textAnchor={d === DECADES[0] ? 'start' : 'middle'}>
              {d}
            </text>
          </g>
        ))}
        {rows.map((r, i) => (
          <g key={r.label}>
            <text className="viz-text" x={LEFT + 4} y={16 + i * ROW} fontWeight={r.mine ? 700 : 400}>
              {r.label}
            </text>
            <rect
              x={LEFT}
              y={21 + i * ROW}
              width={Math.max(2, x(r.wh) - LEFT)}
              height={13}
              rx={3}
              fill={r.mine ? C.amber : C.muted}
              opacity={r.mine ? 1 : 0.5}
            />
            <text className="viz-text" x={x(r.wh) + 5} y={32 + i * ROW} fontWeight={r.mine ? 700 : 400}>
              {fmtWh(r.wh)}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
