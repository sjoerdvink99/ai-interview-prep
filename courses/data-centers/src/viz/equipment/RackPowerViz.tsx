import { useState } from 'react'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type RackKind = 'typical' | 'gpu' | 'liquid'

interface Tray {
  y: number
  height: number
  color: string
}

const METER = 82
const FLOOR = 226
const KETTLE_KW = 2

const trays = (count: number, from: number, step: number, height: number, color: string): Tray[] =>
  range(count).map((i) => ({ y: from + i * step, height, color }))

const RACKS: Record<RackKind, { kw: number; meters: number; cooling: string; trays: Tray[] }> = {
  typical: { kw: 7.5, meters: 2, cooling: 'air', trays: [...trays(1, 8, 0, 5, C.orange), ...trays(9, 72, 9, 6, C.blue)] },
  gpu: { kw: 40.8, meters: 2, cooling: 'air', trays: [...trays(1, 8, 0, 5, C.orange), ...trays(4, 27, 32, 29, C.violet)] },
  liquid: {
    kw: 120,
    meters: 2.5,
    cooling: 'mostly liquid',
    trays: [
      ...trays(3, 8, 6, 4, C.amber),
      ...trays(10, 28, 6, 4, C.violet),
      ...trays(9, 90, 5, 3, C.orange),
      ...trays(8, 137, 6, 4, C.violet),
      ...trays(3, 187, 5, 4, C.amber),
    ],
  },
}

export function RackPowerViz() {
  const [kind, setKind] = useState<RackKind>('typical')
  const rack = RACKS[kind]
  const top = FLOOR - rack.meters * METER
  const kettles = Math.round(rack.kw / KETTLE_KW)

  return (
    <Figure
      caption="Three racks next to a person of 1.75 m. Every amber kettle stands for 2 kW that never switches off. The typical rack is the average from the 2025 Uptime survey, without its few densest sites."
      controls={
        <>
          <Segmented
            options={[
              { value: 'typical', label: 'Typical' },
              { value: 'gpu', label: 'GPUs, air' },
              { value: 'liquid', label: 'NVL72' },
            ]}
            value={kind}
            onChange={setKind}
          />
          <Divider />
          <Readout label="power" value={`${rack.kw} kW`} color={C.amber} />
          <Readout label="kettles" value={kettles} />
          <Readout label="cooled by" value={rack.cooling} color={C.blue} />
        </>
      }
    >
      <svg viewBox="0 0 360 250" role="img" aria-label={`A rack that uses ${rack.kw} kilowatts, as much as ${kettles} kettles`}>
        <line x1={6} x2={354} y1={FLOOR} y2={FLOOR} stroke={C.muted} />
        <rect x={14} y={top} width={50} height={FLOOR - top} rx={3} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        {rack.trays.map((tray) => (
          <rect key={tray.y} x={19} y={top + tray.y - 3} width={40} height={tray.height} rx={1} fill={tray.color} />
        ))}
        <g fill={C.muted}>
          <circle cx={92} cy={FLOOR - 1.75 * METER + 10} r={10} />
          <path d={`M80 ${FLOOR - 118}h24q4 0 4 5v50h-6v63h-8v-55h-4v55h-8v-63h-6v-50q0 -5 4 -5Z`} />
        </g>
        {range(kettles).map((i) => (
          <g key={i} transform={`translate(${132 + (i % 10) * 22} ${FLOOR - 20 - Math.floor(i / 10) * 30})`}>
            <path d="M3 18L5 5H14L16 18Z" fill={C.amber} />
            <path d="M5 5Q9.5 -1 14 5M15 8q5 1 1.5 8M4 9L0 6" stroke={C.amber} strokeWidth={1.8} fill="none" />
          </g>
        ))}
        <text className="viz-text" x={39} y={243} textAnchor="middle">
          rack
        </text>
        <text className="viz-text" x={240} y={243} textAnchor="middle">
          {kettles} kettles
        </text>
      </svg>
    </Figure>
  )
}
