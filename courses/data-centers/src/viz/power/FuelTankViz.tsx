import { useState } from 'react'
import { fuelPerHour, GENERATOR_KW } from '../../lib/power'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const CAR_TANK_LITERS = 50
const fmt = (value: number) => Math.round(value).toLocaleString('en-US')

export function FuelTankViz() {
  const [load, setLoad] = useState(75)
  const [tank, setTank] = useState(30)
  const [hours, setHours] = useState(0)
  const rate = fuelPerHour(load / 100)
  const lasts = (tank * 1000) / rate
  const left = Math.max(0, tank * 1000 - rate * hours)
  const empty = left === 0
  const height = 40 + tank * 1.4
  const level = (left / (tank * 1000)) * height
  const bottom = 206

  return (
    <Figure
      caption="One 3 MW diesel generator and its tank. The fuel use comes from a Kohler data sheet. The tank size is yours to choose."
      controls={
        <>
          <Slider
            label="load on the generator (%)"
            value={load}
            onChange={setLoad}
            min={25}
            max={100}
            step={5}
            digits={0}
            color={C.violet}
          />
          <Slider label="tank (thousand liters)" value={tank} onChange={setTank} min={5} max={80} step={5} digits={0} color={C.amber} />
          <Slider label="hours without grid" value={hours} onChange={setHours} min={0} max={96} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="fuel per hour" value={`${fmt(rate)} L`} color={C.amber} />
          <Readout label="in car tanks of 50 L" value={(rate / CAR_TANK_LITERS).toFixed(1)} />
          <Readout label="a full tank lasts" value={`${lasts.toFixed(0)} hours`} />
          <Readout label="power delivered" value={`${((GENERATOR_KW * load) / 100000).toFixed(1)} MW`} color={C.violet} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 240"
        role="img"
        aria-label={empty ? 'The tank is empty and the generator has stopped' : `${fmt(left)} liters left`}
      >
        <rect x={24} y={bottom - level} width={132} height={level} fill={C.amber} opacity={0.5} />
        <rect x={24} y={bottom - height} width={132} height={height} rx={8} fill="none" stroke={C.muted} strokeWidth={3} />
        <path d="M156 196H206" stroke={empty ? C.faint : C.amber} strokeWidth={4} />
        <rect x={206} y={150} width={130} height={56} rx={6} fill="var(--surface-2)" stroke={empty ? C.muted : C.amber} strokeWidth={2.5} />
        <path d="M318 150V120H330V150" fill="none" stroke={C.muted} strokeWidth={3} />
        {!empty && (
          <g fill={C.muted} opacity={0.45}>
            <circle cx={326} cy={108} r={5} />
            <circle cx={318} cy={95} r={7} />
            <circle cx={307} cy={79} r={9} />
          </g>
        )}
        <text className="viz-text" x={262} y={182} textAnchor="middle">
          {empty ? 'stopped' : 'running'}
        </text>
        <line x1={8} x2={352} y1={bottom} y2={bottom} stroke={C.muted} />
        <text className="viz-text" x={90} y={226} textAnchor="middle">
          {fmt(left)} L left
        </text>
        <text className="viz-text" x={271} y={226} textAnchor="middle">
          generator
        </text>
      </svg>
    </Figure>
  )
}
