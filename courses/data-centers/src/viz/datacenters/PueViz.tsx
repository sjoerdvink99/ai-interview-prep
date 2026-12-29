import { useState } from 'react'
import { CHIP_WORK, CLIMATES, LIGHTS, POWER_LOSSES, coolingDesigns, type Climate } from '../../lib/tour'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 360
const ROW = 54
const MAX = 172
const x = (kwh: number) => (kwh / MAX) * W

export function PueViz() {
  const [climate, setClimate] = useState<Climate>('mild')
  const [selected, setSelected] = useState(2)
  const [fansCount, setFansCount] = useState(true)
  const rows = coolingDesigns(climate, fansCount)
  const chosen = rows[selected]
  const parts = (row: (typeof rows)[number]) => [
    { kwh: CHIP_WORK, color: C.violet, label: 'computing' },
    { kwh: row.fans, color: C.orange, label: 'server fans' },
    { kwh: row.cooling, color: C.blue, label: 'cooling' },
    { kwh: POWER_LOSSES, color: C.rose, label: 'power losses' },
    { kwh: LIGHTS, color: C.muted, label: 'lights' },
  ]
  const legend = rows.length * ROW + 8

  return (
    <Figure
      caption="Energy a site uses for the same 100 kWh of computing. The numbers are invented but realistic. Click a bar to select it."
      controls={
        <>
          <ControlLabel>Climate</ControlLabel>
          <Segmented options={CLIMATES} value={climate} onChange={setClimate} />
          <Toggle label="count server fans as computing" checked={fansCount} onChange={setFansCount} />
          <Divider />
          <ControlLabel>{chosen.name}</ControlLabel>
          <Readout label="PUE" value={chosen.pue.toFixed(2)} />
          <Readout label="total energy" value={`${chosen.total} kWh`} color={C.amber} />
          <Readout label="liters per kWh" value={chosen.wue.toFixed(1)} />
          <Readout label="water used" value={`${(chosen.wue * chosen.it).toFixed(0)} L`} color={C.blue} />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${legend + 40}`}
        role="img"
        aria-label={rows.map((row) => `${row.name} PUE ${row.pue.toFixed(2)}`).join(', ')}
      >
        {rows.map((row, i) => {
          const starts = parts(row).map((_, j, all) => all.slice(0, j).reduce((sum, part) => sum + part.kwh, 0))
          return (
            <g key={row.name} className="clickable" onClick={() => setSelected(i)} opacity={i === selected ? 1 : 0.5}>
              <text className="viz-text" x={0} y={i * ROW + 14} style={{ fill: C.ink }}>
                {row.name}
              </text>
              <text className="viz-text" x={W} y={i * ROW + 14} textAnchor="end">
                PUE {row.pue.toFixed(2)}
              </text>
              {parts(row).map((part, j) => (
                <rect key={part.label} x={x(starts[j])} y={i * ROW + 20} width={x(part.kwh)} height={24} fill={part.color} opacity={0.85} />
              ))}
            </g>
          )
        })}
        {parts(chosen).map((part, i) => (
          <g key={part.label} transform={`translate(${(i % 3) * 122} ${legend + Math.floor(i / 3) * 20})`}>
            <rect width={12} height={12} rx={2} fill={part.color} />
            <text className="viz-text" x={18} y={10}>
              {part.label}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
