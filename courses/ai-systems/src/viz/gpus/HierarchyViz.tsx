import { useState } from 'react'
import { fmtBytes } from '../../lib/hardware'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LEVELS = [
  { name: 'Registers', capacity: 33.8e6, bandwidth: 3.7e14, latency: '~1 cycle' },
  { name: 'Shared mem / L1', capacity: 33.8e6, bandwidth: 3.1e13, latency: '~30 cycles' },
  { name: 'L2 cache', capacity: 5e7, bandwidth: 5.5e12, latency: '~250 cycles' },
  { name: 'HBM', capacity: 8e10, bandwidth: 3.35e12, latency: '~650 cycles' },
  { name: 'Host DRAM', capacity: 2e12, bandwidth: 6.4e10, latency: '~µs over PCIe' },
  { name: 'NVMe SSD', capacity: 3e13, bandwidth: 7e9, latency: '~100 µs' },
]

const W = 460
const NAME = 104
const COL = 170
const GAP = 8
const ROW = 36
const CAP: [number, number] = [6, 14]
const BW: [number, number] = [9, 15]
const FAST = { 'shared memory': 1, L2: 2 } as const

const bar = (v: number, [lo, hi]: [number, number]) => Math.max(4, ((Math.log10(v) - lo) / (hi - lo)) * COL)
const fmtBw = (b: number) => (b >= 1e12 ? `${Number((b / 1e12).toPrecision(3))} TB/s` : `${Number((b / 1e9).toPrecision(3))} GB/s`)

export function HierarchyViz() {
  const [fast, setFast] = useState<keyof typeof FAST>('shared memory')
  const [reuse, setReuse] = useState(1)
  const near = LEVELS[FAST[fast]]
  const hbm = LEVELS[3]
  const hit = 1 - 1 / reuse
  const effective = 1 / (hit / near.bandwidth + (1 - hit) / hbm.bandwidth)
  const height = 30 + LEVELS.length * ROW

  return (
    <Figure
      caption="Each row is one level of memory, from the registers next to the arithmetic units down to disk. Left: how much it holds for the whole GPU. Right: how fast it can be read. Both are log scales. A kernel that reuses each byte r times after fetching it from HBM sees an effective bandwidth between the two highlighted rows."
      controls={
        <>
          <Formula>
            {'\\beta_{\\text{eff}} = \\left(\\frac{h}{\\beta_{\\text{fast}}} + \\frac{1-h}{\\beta_{\\text{HBM}}}\\right)^{-1}'}
          </Formula>
          <Segmented options={Object.keys(FAST) as (keyof typeof FAST)[]} value={fast} onChange={setFast} />
          <Slider
            label="r \text{ (uses per HBM byte)}"
            value={reuse}
            onChange={setReuse}
            min={1}
            max={64}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="h = 1 - 1/r" value={fmt(hit)} />
          <Readout label="\beta_{\text{eff}}" value={fmtBw(effective)} color={C.orange} />
          <Readout label="\beta_{\text{eff}} / \beta_{\text{HBM}}" value={`${fmt(effective / hbm.bandwidth, 1)}×`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${height}`}>
        <text className="viz-text" x={NAME} y={12}>
          capacity
        </text>
        <text className="viz-text" x={NAME + COL + GAP} y={12}>
          bandwidth
        </text>
        {LEVELS.map((l, i) => {
          const y = 24 + i * ROW
          const lit = l === near || l === hbm
          return (
            <g key={l.name} opacity={lit ? 1 : 0.55}>
              <text className="viz-word" x={0} y={y + 13} fill={C.ink}>
                {l.name}
              </text>
              <text className="viz-text" x={0} y={y + 27}>
                {l.latency}
              </text>
              <rect x={NAME} y={y + 2} width={bar(l.capacity, CAP)} height={14} rx={3} fill={C.muted} />
              <text className="bar-value" x={NAME + 4} y={y + 29}>
                {fmtBytes(l.capacity)}
              </text>
              <rect x={NAME + COL + GAP} y={y + 2} width={bar(l.bandwidth, BW)} height={14} rx={3} fill={C.orange} />
              <text className="bar-value" x={NAME + COL + GAP + 4} y={y + 29}>
                {fmtBw(l.bandwidth)}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
