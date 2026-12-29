import { useState } from 'react'
import { airFlow, waterFlow } from '../../lib/heat'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const RACK_FACE_M2 = 0.7
const ZONES = [
  { to: 20, label: 'air works', color: C.aqua },
  { to: 50, label: 'air, with effort', color: C.amber },
  { to: 300, label: 'needs liquid', color: C.rose },
]
const FLOOR = 190
const METER = 40

export function CoolingViz() {
  const [rackKW, setRackKW] = useState(120)
  const [rise, setRise] = useState(12)
  const air = airFlow(rackKW, rise)
  const water = waterFlow(rackKW, rise)
  const wind = air / RACK_FACE_M2
  const zone = ZONES.find(({ to }) => rackKW <= to) ?? ZONES[2]
  const airSide = Math.cbrt(air) * METER
  const waterSide = Math.cbrt(water / 60_000) * METER

  return (
    <Figure
      caption="How much air or water must pass a rack every second to carry its heat away. The blocks are drawn to scale beside a person of 1.75 meters."
      controls={
        <>
          <Slider
            label="heat from the rack (kW)"
            value={rackKW}
            onChange={setRackKW}
            min={5}
            max={300}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Slider label="degrees warmer" value={rise} onChange={setRise} min={5} max={20} step={1} digits={0} />
          <Divider />
          <Readout label="air" value={`${air.toFixed(1)} m³/s`} color={C.blue} />
          <Readout label="wind through the rack" value={`${Math.round(wind * 3.6)} km/h`} />
          <Readout label="water" value={`${water.toFixed(0)} L/min`} color={C.aqua} />
          <Readout label="verdict" value={zone.label} color={zone.color} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 228"
        role="img"
        aria-label={`${air.toFixed(1)} cubic meters of air or ${(water / 60).toFixed(1)} liters of water every second`}
      >
        <line x1={0} x2={360} y1={FLOOR} y2={FLOOR} stroke={C.muted} />
        <rect x={10} y={FLOOR - airSide} width={airSide} height={airSide} fill={C.blue} opacity={0.3} stroke={C.blue} strokeWidth={1.5} />
        <circle cx={196} cy={FLOOR - 63} r={7} fill={C.muted} />
        <path
          d={`M196 ${FLOOR - 54}V${FLOOR - 28}M184 ${FLOOR - 42}H208M196 ${FLOOR - 28}L188 ${FLOOR - 3}M196 ${FLOOR - 28}L204 ${FLOOR - 3}`}
          fill="none"
          stroke={C.muted}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <rect x={288 - waterSide / 2} y={FLOOR - waterSide} width={waterSide} height={waterSide} fill={C.aqua} />
        <path
          d={`M288 ${FLOOR - 40}V${FLOOR - 16}M283 ${FLOOR - 23}L288 ${FLOOR - 14}L293 ${FLOOR - 23}`}
          fill="none"
          stroke={C.aqua}
          strokeWidth={2}
        />
        <text className="viz-text" x={10} y={FLOOR + 17}>
          air every second
        </text>
        <text className="viz-text" x={10} y={FLOOR + 33} style={{ fill: C.ink }}>
          {air.toFixed(1)} m³
        </text>
        <text className="viz-text" x={288} y={FLOOR + 17} textAnchor="middle">
          water every second
        </text>
        <text className="viz-text" x={288} y={FLOOR + 33} textAnchor="middle" style={{ fill: C.ink }}>
          {(water / 60).toFixed(1)} liters
        </text>
      </svg>
    </Figure>
  )
}
