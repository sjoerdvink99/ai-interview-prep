import { useState } from 'react'
import { GRIDS, fmtEnergy } from '../../lib/facility'
import { embodiedTons, operationalTons, runGWh } from '../../lib/resources'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type GridName = (typeof GRIDS)[number]['name']

const LEFT = 6
const PLOT = 262
const GPUS = 16384
const DAYS = 54
const GWH = runGWh(GPUS, DAYS, 1)
const LONGEST = operationalTons(GWH, Math.max(...GRIDS.map((g) => g.gPerKWh)))
const LABELS = ['Hydro', 'EU', 'US', 'Coal']

const tons = (t: number) => `${(t >= 1000 ? Math.round(t / 100) * 100 : t >= 10 ? Math.round(t) : 0).toLocaleString('en-US')} t`

export function CarbonViz() {
  const [grid, setGrid] = useState<GridName>('US average')
  const [kgPerGpu, setKgPerGpu] = useState(284)
  const [years, setYears] = useState(5)
  const [contracts, setContracts] = useState(0)

  const grams = GRIDS.find((g) => g.name === grid)!.gPerKWh
  const electricity = operationalTons(GWH, grams)
  const making = embodiedTons(GPUS, kgPerGpu, DAYS, years)
  const width = (t: number) => (t / LONGEST) * PLOT
  const bars = [
    { label: 'What the local grid emitted', electricity, y: 26 },
    { label: 'After subtracting clean contracts', electricity: electricity * (1 - contracts / 100), y: 100 },
  ]

  return (
    <Figure
      caption="One training run of 54 days on 16,384 GPUs, counted in two ways. A ton here is a metric ton, or 1,000 kg."
      controls={
        <>
          <ControlLabel>Electricity from</ControlLabel>
          <Segmented options={GRIDS.map((g, i) => ({ value: g.name, label: LABELS[i] }))} value={grid} onChange={setGrid} />
          <Slider
            label="clean contracts (%)"
            value={contracts}
            onChange={setContracts}
            min={0}
            max={100}
            step={1}
            digits={0}
            color={C.aqua}
          />
          <Slider
            label="making one GPU (kg)"
            value={kgPerGpu}
            onChange={setKgPerGpu}
            min={100}
            max={3000}
            step={4}
            digits={0}
            color={C.orange}
          />
          <Slider label="years in service" value={years} onChange={setYears} min={2} max={8} step={1} digits={0} />
          <Divider />
          <Readout label="energy used" value={fmtEnergy(GWH * 1e9)} color={C.amber} />
          <Readout label="from electricity" value={tons(electricity)} color={C.violet} />
          <Readout label="from making GPUs" value={tons(making)} color={C.orange} />
          <Readout label="share of making" value={`${Math.round((100 * making) / (making + electricity))}%`} />
        </>
      }
    >
      <svg viewBox="0 0 360 184" role="img" aria-label={`Electricity emits ${tons(electricity)} and making the GPUs ${tons(making)}`}>
        {bars.map((b) => (
          <g key={b.label}>
            <text className="viz-text" x={LEFT} y={b.y - 8}>
              {b.label}
            </text>
            <rect x={LEFT} y={b.y} width={width(b.electricity)} height={34} fill={C.violet} />
            <rect x={LEFT + width(b.electricity)} y={b.y} width={Math.max(1.5, width(making))} height={34} fill={C.orange} />
            <text className="viz-text" x={LEFT + width(b.electricity + making) + 8} y={b.y + 21} fontWeight={700}>
              {tons(b.electricity + making)}
            </text>
          </g>
        ))}
        <rect x={LEFT} y={162} width={11} height={11} rx={2} fill={C.violet} />
        <text className="viz-text" x={LEFT + 17} y={172}>
          electricity
        </text>
        <rect x={LEFT + 104} y={162} width={11} height={11} rx={2} fill={C.orange} />
        <text className="viz-text" x={LEFT + 121} y={172}>
          making the GPUs
        </text>
      </svg>
    </Figure>
  )
}
