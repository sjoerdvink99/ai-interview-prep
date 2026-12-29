import { useState } from 'react'
import { HOME_AVG_KW, fmtCount, fmtEnergy, fmtPower } from '../../lib/facility'
import { DESIGNS, sizeCluster, type Design } from '../../lib/tour'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const COUNTS = { '8': 8, '1,000': 1000, '16,384': 16_384, '100,000': 100_000, '1 million': 1_000_000 }
type Count = keyof typeof COUNTS

const W = 360
const ROW = 42
const LOG_MIN = -0.5
const LOG_MAX = 6.5
const HALO = { stroke: 'var(--surface)', strokeWidth: 5, paintOrder: 'stroke' } as const
const TICKS = [
  { kw: 1, label: '1 kW' },
  { kw: 100, label: '100 kW' },
  { kw: 10_000, label: '10 MW' },
  { kw: 1_000_000, label: '1 GW' },
]
const x = (kw: number) => ((Math.log10(kw) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * W

export function CampusViz() {
  const [design, setDesign] = useState<Design>('H100, air')
  const [count, setCount] = useState<Count>('100,000')
  const [pue, setPue] = useState(1.3)
  const site = sizeCluster(design, COUNTS[count], pue)
  const bottom = site.levels.length * ROW + 6

  return (
    <Figure
      caption="Each bar is the power of one unit at that level. Every labeled line is 100 times more power than the one before. Violet is computing, amber is the building. Halls of 16 MW and four halls in a building are our assumptions."
      controls={
        <>
          <ControlLabel>Kind of rack</ControlLabel>
          <Segmented options={Object.keys(DESIGNS) as Design[]} value={design} onChange={setDesign} />
          <ControlLabel>Number of GPUs</ControlLabel>
          <Segmented options={Object.keys(COUNTS) as Count[]} value={count} onChange={setCount} />
          <Slider
            label="site power per watt of computing"
            value={pue}
            onChange={setPue}
            min={1.05}
            max={2}
            step={0.01}
            digits={2}
            color={C.amber}
          />
          <Divider />
          <Readout label="computing" value={fmtPower(site.itKW)} color={C.violet} />
          <Readout label="whole site" value={fmtPower(site.siteKW)} color={C.amber} />
          <Readout label="energy per year" value={fmtEnergy(site.yearWh)} />
          <Readout label="average US homes" value={fmtCount(site.siteKW / HOME_AVG_KW)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${bottom + 20}`} role="img" aria-label={`${count} GPUs need ${fmtPower(site.siteKW)}`}>
        {TICKS.map(({ kw, label }) => (
          <g key={label}>
            <line x1={x(kw)} x2={x(kw)} y1={0} y2={bottom} stroke={C.faint} strokeDasharray="2 4" />
            <text className="viz-text" x={x(kw)} y={bottom + 15} textAnchor="middle">
              {label}
            </text>
          </g>
        ))}
        {site.levels.map((level, i) => (
          <g key={level.name}>
            <text className="viz-text" x={0} y={i * ROW + 14} style={{ ...HALO, fill: C.ink }}>
              {level.count.toLocaleString('en-US')} × {level.name}
            </text>
            <text className="viz-text" x={W} y={i * ROW + 14} textAnchor="end" style={HALO}>
              {fmtPower(level.kw)} each
            </text>
            <rect y={i * ROW + 20} width={x(level.kw)} height={14} rx={3} fill={level.computing ? C.violet : C.amber} opacity={0.85} />
          </g>
        ))}
      </svg>
    </Figure>
  )
}
