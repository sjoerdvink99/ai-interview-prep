import { useState } from 'react'
import { setpointPower } from '../../lib/humid-air'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 360
const H = 226
const [MIN, MAX] = [18, 35]
const INLETS = linspace(MIN, MAX, 60)
const x = (inlet: number) => 14 + ((inlet - MIN) / (MAX - MIN)) * 332
const y = (kW: number) => 196 - (kW / 400) * 176
const edge = (kW: (inlet: number) => number) => INLETS.map((t) => `${x(t).toFixed(1)} ${y(kW(t)).toFixed(1)}`)
const band = (low: (inlet: number) => number, high: (inlet: number) => number) => `M${[...edge(high), ...edge(low).reverse()].join('L')}Z`

export function SetpointViz() {
  const [inlet, setInlet] = useState(18)
  const { chiller, fans, total } = setpointPower(inlet)

  return (
    <Figure
      caption="Power to keep 1,000 kW of servers cool, for each temperature of the air they breathe in. The numbers come from a simple model with invented fans. Real servers differ, but the shape is the same."
      controls={
        <>
          <Slider
            label="air into the servers (°C)"
            value={inlet}
            onChange={setInlet}
            min={MIN}
            max={MAX}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Divider />
          <Readout label="chiller" value={`${Math.round(chiller)} kW`} color={C.blue} />
          <Readout label="fans in the servers" value={`${Math.round(fans)} kW`} color={C.violet} />
          <Readout label="together" value={`${Math.round(total)} kW`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`At ${inlet} degrees cooling takes ${Math.round(total)} kilowatts`}>
        <path
          d={band(
            () => 0,
            (t) => setpointPower(t).chiller,
          )}
          fill={C.blue}
          opacity={0.4}
        />
        <path
          d={band(
            (t) => setpointPower(t).chiller,
            (t) => setpointPower(t).total,
          )}
          fill={C.violet}
          opacity={0.5}
        />
        <line x1={x(MIN)} x2={x(MAX)} y1={y(0)} y2={y(0)} stroke={C.muted} />
        <line x1={x(inlet)} x2={x(inlet)} y1={y(0)} y2={y(total)} stroke={C.ink} strokeWidth={2} />
        <circle cx={x(inlet)} cy={y(total)} r={6} fill={C.ink} stroke="var(--surface)" strokeWidth={2} />
        <text className="viz-text" x={x(22.3)} y={y(110)} textAnchor="middle" style={{ fill: C.ink }}>
          chiller
        </text>
        <text className="viz-text" x={x(33)} y={y(225)} textAnchor="middle" style={{ fill: C.ink }}>
          server fans
        </text>
        {[18, 27, 35].map((t) => (
          <text key={t} className="viz-text" x={x(t)} y={214} textAnchor={t === MIN ? 'start' : t === MAX ? 'end' : 'middle'}>
            {t} °C
          </text>
        ))}
      </svg>
    </Figure>
  )
}
