import { useState } from 'react'
import { matchHeat, townDemand } from '../../lib/heat-reuse'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TOWN_MW = 20
const DEMAND = townDemand(TOWN_MW)
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const y = (mw: number) => 196 - (mw / 42) * 172

export function SeasonViz() {
  const [supply, setSupply] = useState(10)
  const { used, usedShare, coveredShare } = matchHeat(supply, DEMAND)

  return (
    <Figure
      caption="A town that needs 20 MW of heat on average over a year. Outlines show what the town needs each month. Rose is waste heat that warms homes. Light blue is waste heat nobody wants that month. The seasons follow the monthly temperatures of Stockholm in 2025. The rest is invented."
      controls={
        <>
          <Slider
            label="heat from the data center (MW)"
            value={supply}
            onChange={setSupply}
            min={2}
            max={40}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Divider />
          <Readout label="waste heat that gets used" value={`${Math.round(usedShare * 100)}%`} color={C.rose} />
          <Readout label="town heated by the data center" value={`${Math.round(coveredShare * 100)}%`} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 226"
        role="img"
        aria-label={`${supply} megawatts of waste heat covers ${Math.round(coveredShare * 100)} percent of the demand`}
      >
        {DEMAND.map((demand, i) => {
          const x = 32 + i * 27
          return (
            <g key={i}>
              {supply > demand && <rect x={x} y={y(supply)} width={22} height={y(demand) - y(supply)} fill={C.blue} opacity={0.25} />}
              <rect x={x} y={y(used[i])} width={22} height={y(0) - y(used[i])} fill={C.rose} opacity={0.75} />
              <rect x={x} y={y(demand)} width={22} height={y(0) - y(demand)} fill="none" stroke={C.ink} strokeWidth={1.5} />
              <text className="viz-text" x={x + 11} y={211} textAnchor="middle">
                {MONTHS[i]}
              </text>
            </g>
          )
        })}
        <line x1={28} x2={356} y1={y(supply)} y2={y(supply)} stroke={C.rose} strokeWidth={2} strokeDasharray="6 4" />
        <line x1={28} x2={356} y1={y(0)} y2={y(0)} stroke={C.muted} />
        {[0, 20, 40].map((mw) => (
          <text key={mw} className="viz-text" x={24} y={y(mw) + 4} textAnchor="end">
            {mw}
          </text>
        ))}
        <text className="viz-text" x={4} y={12}>
          MW
        </text>
      </svg>
    </Figure>
  )
}
