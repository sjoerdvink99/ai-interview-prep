import { useState } from 'react'
import { fmtEnergy } from '../../lib/facility'
import { homesForAYear, runGWh } from '../../lib/resources'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const COLUMNS = 16
const ROWS = 8
const HOMES_PER_HOUSE = 100

const COUNT = {
  chips: { label: 'GPUs only', kw: 0.7 },
  site: { label: 'Whole site', kw: 1.5 },
}

type Count = keyof typeof COUNT

export function TrainingHomesViz() {
  const [thousands, setThousands] = useState(16)
  const [days, setDays] = useState(78)
  const [count, setCount] = useState<Count>('chips')
  const gwh = runGWh(thousands * 1000, days, COUNT[count].kw)
  const homes = homesForAYear(gwh)
  const lit = Math.round(homes / HOMES_PER_HOUSE)

  return (
    <Figure
      caption="Every amber house stands for 100 US homes and the electricity they use in a year."
      controls={
        <>
          <Slider
            label="GPUs (thousands)"
            value={thousands}
            onChange={setThousands}
            min={1}
            max={30}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Slider label="days" value={days} onChange={setDays} min={1} max={120} step={1} digits={0} />
          <ControlLabel>What you count</ControlLabel>
          <Segmented
            options={(Object.keys(COUNT) as Count[]).map((value) => ({ value, label: COUNT[value].label }))}
            value={count}
            onChange={setCount}
          />
          <Divider />
          <Readout label="power per GPU" value={`${COUNT[count].kw} kW`} />
          <Readout label="GPU-hours" value={`${((thousands * days * 24) / 1000).toFixed(1)} million`} color={C.violet} />
          <Readout label="energy" value={fmtEnergy(gwh * 1e9)} color={C.amber} />
          <Readout label="homes for a year" value={Math.round(homes).toLocaleString('en-US')} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 208"
        role="img"
        aria-label={`The training run uses as much electricity as ${Math.round(homes)} homes in a year`}
      >
        {Array.from({ length: COLUMNS * ROWS }, (_, i) => {
          const [left, top] = [5 + (i % COLUMNS) * 22, 6 + Math.floor(i / COLUMNS) * 25]
          const on = i < lit
          return (
            <path
              key={i}
              d={`M${left} ${top + 8}L${left + 9} ${top}L${left + 18} ${top + 8}V${top + 19}H${left}Z`}
              fill={on ? C.amber : 'none'}
              stroke={on ? C.amber : C.faint}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          )
        })}
      </svg>
    </Figure>
  )
}
