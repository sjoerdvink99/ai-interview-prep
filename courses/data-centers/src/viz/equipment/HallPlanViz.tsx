import { useState } from 'react'
import { range } from '@core/lib/math'
import { GPU_SERVER, HALL_KW, planHall } from '../../lib/workloads'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const COLUMNS = 15
const LABEL_SERVERS = planHall(GPU_SERVER.ratedKw).servers
const BAR = 320

export function HallPlanViz() {
  const [planned, setPlanned] = useState(GPU_SERVER.ratedKw)
  const { servers, highestKw, safe } = planHall(planned)
  const color = safe ? C.amber : C.rose
  const limitX = 20 + (HALL_KW / 1200) * BAR

  return (
    <Figure
      caption="A hall with 1,000 kW for its servers. Violet servers fit when you plan with the label. Aqua servers are the extra ones you get by planning lower. The bar shows the hall when every server draws its measured highest, 8.48 kW, at the same moment."
      controls={
        <>
          <Slider label="planned per server (kW)" value={planned} onChange={setPlanned} min={7.8} max={10.2} step={0.1} color={C.amber} />
          <Divider />
          <Readout label="servers in the hall" value={servers} color={C.violet} />
          <Readout label="all busy at once" value={`${Math.round(highestKw).toLocaleString('en-US')} kW`} color={color} />
          <Readout label="result" value={safe ? 'stays within' : 'too much'} />
        </>
      }
    >
      <svg viewBox="0 0 360 250" role="img" aria-label={`${servers} servers draw at most ${Math.round(highestKw)} kilowatts`}>
        {range(servers).map((i) => (
          <rect
            key={i}
            x={20 + (i % COLUMNS) * 21.5}
            y={10 + Math.floor(i / COLUMNS) * 17}
            width={18}
            height={13}
            rx={2}
            fill={i < LABEL_SERVERS ? C.violet : C.aqua}
          />
        ))}
        <rect x={20} y={194} width={BAR} height={22} rx={4} fill="var(--surface-2)" />
        <rect x={20} y={194} width={(highestKw / 1200) * BAR} height={22} rx={4} fill={color} />
        <line x1={limitX} x2={limitX} y1={186} y2={224} stroke={C.ink} strokeWidth={3} />
        <text className="viz-text" x={limitX} y={241} textAnchor="middle">
          limit 1,000 kW
        </text>
      </svg>
    </Figure>
  )
}
