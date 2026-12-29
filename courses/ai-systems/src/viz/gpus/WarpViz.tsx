import { useState } from 'react'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 460
const LEFT = 58
const T = 1000
const ROWS = 16
const ROW = 13

interface Span {
  warp: number
  start: number
  end: number
  readyAt: number
}

function simulate(warps: number, compute: number, stall: number) {
  const readyAt = Array(warps).fill(0)
  const spans: Span[] = []
  let t = 0
  while (t < T) {
    const warp = readyAt.indexOf(Math.min(...readyAt))
    const start = Math.max(t, readyAt[warp])
    if (start >= T) break
    const end = Math.min(T, start + compute)
    readyAt[warp] = start + compute + stall
    spans.push({ warp, start, end, readyAt: readyAt[warp] })
    t = start + compute
  }
  return spans
}

export function WarpViz() {
  const [warps, setWarps] = useState(4)
  const [compute, setCompute] = useState(40)
  const [stall, setStall] = useState(500)

  const spans = simulate(warps, compute, stall)
  const busy = spans.reduce((s, x) => s + x.end - x.start, 0) / T
  const needed = Math.ceil((compute + stall) / compute)
  const x = (c: number) => LEFT + (Math.min(c, T) / T) * (W - LEFT)
  const height = 40 + ROWS * ROW

  return (
    <Figure
      caption="One warp scheduler on an SM over 1,000 clock cycles. Each warp computes for a while (blue), then waits hundreds of cycles for memory (orange). Only one warp can issue at a time, so the top row shows whether the arithmetic units are busy. With few warps, they sit idle; add warps until the gaps close."
      controls={
        <>
          <Formula>{'U = \\min\\left(1,\\ \\frac{W\\,c}{c + s}\\right)'}</Formula>
          <Slider
            label="W \text{ (resident warps)}"
            value={warps}
            onChange={setWarps}
            min={1}
            max={ROWS}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="c \text{ (compute cycles)}"
            value={compute}
            onChange={setCompute}
            min={10}
            max={100}
            step={5}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="s \text{ (memory stall cycles)}"
            value={stall}
            onChange={setStall}
            min={100}
            max={800}
            step={50}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="U \text{ (busy share)}" value={`${Math.round(busy * 100)}%`} color={C.blue} />
          <Readout label="\text{warps to hide } s" value={needed} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        <text className="viz-text" x={0} y={18}>
          pipeline
        </text>
        <rect x={LEFT} y={6} width={W - LEFT} height={16} rx={3} fill="var(--surface-2)" />
        {spans.map((s, i) => (
          <rect key={i} x={x(s.start)} y={6} width={Math.max(0.5, x(s.end) - x(s.start))} height={16} fill={C.blue} />
        ))}
        {Array.from({ length: warps }, (_, w) => (
          <text key={w} className="viz-text" x={0} y={40 + w * ROW + 10}>
            {`warp ${w}`}
          </text>
        ))}
        {spans.map((s, i) => {
          const y = 40 + s.warp * ROW
          return (
            <g key={i}>
              <rect x={x(s.start)} y={y} width={Math.max(0.5, x(s.end) - x(s.start))} height={ROW - 3} fill={C.blue} />
              {s.end < T && (
                <rect x={x(s.end)} y={y + 3} width={x(s.readyAt) - x(s.end)} height={ROW - 9} rx={2} fill={C.orange} opacity={0.55} />
              )}
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
