import { useState } from 'react'
import { range } from '@core/lib/math'
import { MACHINES, RACK, fillRack, type MachineKind, type RackLimit } from '../../lib/racks'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LIMITS_KW = ['10', '20', '45'] as const
const UNIT = 5.2
const LEFT = 26
const WIDTH = 118
const TOP = 20
const FLOOR = TOP + RACK.units * UNIT
const GAUGE_X = 190
const GAUGE_W = 156
const COLORS: Record<MachineKind, string> = { gpu: C.violet, storage: C.aqua, standard: C.blue }

const MESSAGES: Record<RackLimit, string> = {
  space: 'Space ran out first',
  power: 'Power ran out first',
  weight: 'Weight ran out first',
}

function Gauge({ y, label, share, color }: { y: number; label: string; share: number; color: string }) {
  return (
    <g>
      <text className="viz-text" x={GAUGE_X} y={y}>
        {label}
      </text>
      <rect x={GAUGE_X} y={y + 7} width={GAUGE_W} height={14} rx={4} fill="var(--surface-2)" stroke={C.faint} />
      <rect x={GAUGE_X} y={y + 7} width={GAUGE_W * Math.min(1, share)} height={14} rx={4} fill={color} />
    </g>
  )
}

export function RackFillViz() {
  const [standard, setStandard] = useState(10)
  const [storage, setStorage] = useState(0)
  const [gpu, setGpu] = useState(0)
  const [limit, setLimit] = useState<(typeof LIMITS_KW)[number]>('10')
  const rack = fillRack({ standard, storage, gpu }, Number(limit))

  return (
    <Figure
      caption="A rack of 42 units, filled from the bottom with the heaviest machines first. The top two units hold a network switch. The power and weight of the machines are round example numbers, and so is the limit of 1,000 kg."
      controls={
        <>
          <Slider label="standard servers" value={standard} onChange={setStandard} min={0} max={41} step={1} digits={0} color={C.blue} />
          <Slider label="storage boxes" value={storage} onChange={setStorage} min={0} max={10} step={1} digits={0} color={C.aqua} />
          <Slider label="GPU servers" value={gpu} onChange={setGpu} min={0} max={5} step={1} digits={0} color={C.violet} />
          <ControlLabel>Power for this rack (kW)</ControlLabel>
          <Segmented options={LIMITS_KW} value={limit} onChange={setLimit} />
          <Divider />
          <Readout label="machines in the rack" value={rack.placed.length} />
          <Readout label="left on the floor" value={rack.refused} color={C.rose} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 252"
        role="img"
        aria-label={`A rack with ${rack.placed.length} machines. ${rack.stoppedBy ? MESSAGES[rack.stoppedBy] : 'Everything fits'}`}
      >
        <rect
          x={LEFT - 8}
          y={TOP - 6}
          width={WIDTH + 16}
          height={FLOOR - TOP + 12}
          rx={4}
          fill="var(--surface-2)"
          stroke={C.ink}
          strokeWidth={2}
        />
        {range(RACK.units + 1).map((i) => (
          <line
            key={i}
            x1={LEFT}
            x2={LEFT + WIDTH}
            y1={TOP + i * UNIT}
            y2={TOP + i * UNIT}
            stroke={C.faint}
            strokeWidth={0.5}
            opacity={0.6}
          />
        ))}
        <rect x={LEFT} y={TOP} width={WIDTH} height={RACK.networkUnits * UNIT - 1} rx={1} fill={C.orange} />
        {rack.placed.map(({ kind, bottom }) => {
          const { units } = MACHINES[kind]
          const height = units * UNIT - 1
          const y = FLOOR - (bottom + units) * UNIT
          return (
            <g key={bottom}>
              <rect x={LEFT} y={y} width={WIDTH} height={height} rx={1.5} fill={COLORS[kind]} />
              <circle cx={LEFT + WIDTH - 6} cy={y + height / 2} r={1.4} fill="var(--surface)" />
            </g>
          )
        })}
        <Gauge y={36} label={`space ${rack.units} of ${RACK.units} units`} share={rack.units / RACK.units} color={C.blue} />
        <Gauge y={88} label={`power ${rack.kw.toFixed(1)} of ${limit} kW`} share={rack.kw / Number(limit)} color={C.amber} />
        <Gauge
          y={140}
          label={`weight ${rack.kg} of ${RACK.maxKg.toLocaleString('en-US')} kg`}
          share={rack.kg / RACK.maxKg}
          color={C.muted}
        />
        <text x={GAUGE_X} y={206} fontSize={13} fontWeight={600} fill={rack.stoppedBy ? C.rose : C.aqua}>
          {rack.stoppedBy ? MESSAGES[rack.stoppedBy] : 'Everything fits'}
        </text>
      </svg>
    </Figure>
  )
}
