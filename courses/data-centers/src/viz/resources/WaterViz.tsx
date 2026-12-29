import { useState } from 'react'
import { waterLiters } from '../../lib/resources'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const COOLING = {
  evaporative: { label: 'Evaporative cooling', short: 'Evaporative', pue: 1.12, wue: 1.6 },
  towers: { label: 'Chillers with cooling towers', short: 'Towers', pue: 1.35, wue: 1.0 },
  dry: { label: 'Air-cooled chillers', short: 'Air-cooled', pue: 1.5, wue: 0.05 },
  liquid: { label: 'Warm liquid with dry coolers', short: 'Warm liquid', pue: 1.12, wue: 0.1 },
}

const GRID = {
  renewables: { label: 'Wind, solar', liters: 0.1 },
  gas: { label: 'Gas', liters: 1.0 },
  thermal: { label: 'Coal, nuclear', liters: 2.5 },
  us: { label: 'US average', liters: 4.5 },
}

const WORK = {
  campus: { label: '100 MW for a year', itKWh: 100_000 * 8760 },
  prompt: { label: 'One answer', itKWh: 0.00022 },
}

type Cooling = keyof typeof COOLING
type Grid = keyof typeof GRID
type Work = keyof typeof WORK

const keys = <T extends string>(record: Record<T, unknown>) => Object.keys(record) as T[]
const amount = (liters: number) => (liters < 1 ? `${(liters * 1000).toFixed(2)} mL` : `${(liters / 1e9).toFixed(2)} billion L`)

const LEFT = 6
const PLOT = 258
const ROW = 52
const PALE = `color-mix(in srgb, ${C.blue} 35%, var(--surface))`

export function WaterViz() {
  const [cooling, setCooling] = useState<Cooling>('evaporative')
  const [grid, setGrid] = useState<Grid>('us')
  const [work, setWork] = useState<Work>('campus')

  const rows = keys(COOLING).map((id) => ({
    id,
    ...waterLiters(WORK[work].itKWh, COOLING[id].pue, COOLING[id].wue, GRID[grid].liters),
  }))
  const max = Math.max(...rows.map((r) => r.onSite + r.atPlant))
  const picked = rows.find((r) => r.id === cooling)!

  return (
    <Figure
      caption="The same computing under four cooling designs. The numbers are round examples and not measurements of a real site."
      controls={
        <>
          <ControlLabel>Work</ControlLabel>
          <Segmented options={keys(WORK).map((value) => ({ value, label: WORK[value].label }))} value={work} onChange={setWork} />
          <ControlLabel>Electricity from</ControlLabel>
          <Segmented options={keys(GRID).map((value) => ({ value, label: GRID[value].label }))} value={grid} onChange={setGrid} />
          <ControlLabel>Look closer at</ControlLabel>
          <Segmented
            options={keys(COOLING).map((value) => ({ value, label: COOLING[value].short }))}
            value={cooling}
            onChange={setCooling}
          />
          <Divider />
          <Readout label="PUE" value={COOLING[cooling].pue.toFixed(2)} color={C.amber} />
          <Readout label="WUE (L per kWh)" value={COOLING[cooling].wue.toFixed(2)} />
          <Readout label="on site" value={amount(picked.onSite)} color={C.blue} />
          <Readout label="at power plants" value={amount(picked.atPlant)} color={PALE} />
          <Readout label="total" value={amount(picked.onSite + picked.atPlant)} />
        </>
      }
    >
      <svg
        viewBox={`0 0 360 ${rows.length * ROW + 30}`}
        role="img"
        aria-label="Water use of four cooling designs, on site and at power plants"
      >
        {rows.map((r, i) => {
          const [onSite, atPlant] = [(r.onSite / max) * PLOT, (r.atPlant / max) * PLOT]
          const y = i * ROW
          return (
            <g key={r.id} opacity={r.id === cooling ? 1 : 0.55}>
              <text className="viz-text" x={LEFT} y={y + 15} fontWeight={r.id === cooling ? 700 : 400}>
                {COOLING[r.id].label}
              </text>
              <rect x={LEFT} y={y + 21} width={Math.max(1, onSite)} height={20} fill={C.blue} />
              <rect x={LEFT + onSite} y={y + 21} width={Math.max(1, atPlant)} height={20} fill={PALE} />
              <text className="viz-text" x={LEFT + onSite + atPlant + 6} y={y + 35}>
                {amount(r.onSite + r.atPlant)}
              </text>
            </g>
          )
        })}
        <rect x={LEFT} y={rows.length * ROW + 12} width={11} height={11} rx={2} fill={C.blue} />
        <text className="viz-text" x={LEFT + 17} y={rows.length * ROW + 22}>
          on site
        </text>
        <rect x={LEFT + 90} y={rows.length * ROW + 12} width={11} height={11} rx={2} fill={PALE} />
        <text className="viz-text" x={LEFT + 107} y={rows.length * ROW + 22}>
          at power plants
        </text>
      </svg>
    </Figure>
  )
}
