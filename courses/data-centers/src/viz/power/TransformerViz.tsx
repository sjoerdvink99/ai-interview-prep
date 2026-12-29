import { useState } from 'react'
import { current } from '../../lib/electricity'
import { turnsVoltage } from '../../lib/power'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const VOLTS_IN = 10_000
const TURNS_IN = 50
const WATTS = 100_000
const TOP = 52
const COIL = 132
const fmt = (value: number) => Math.round(value).toLocaleString('en-US')
const wire = (amps: number) => Math.min(9, 0.9 + Math.sqrt(amps) * 0.38)

function Coil({ x, turns, width, color }: { x: number; turns: number; width: number; color: string }) {
  const gap = COIL / turns
  return (
    <g stroke={color} strokeWidth={Math.min(width, gap * 0.75)} strokeLinecap="round">
      {Array.from({ length: turns }, (_, i) => (
        <line key={i} x1={x - 21} x2={x + 21} y1={TOP + gap * (i + 0.5) + 2} y2={TOP + gap * (i + 0.5) - 2} />
      ))}
    </g>
  )
}

export function TransformerViz() {
  const [turns, setTurns] = useState(2)
  const volts = turnsVoltage(VOLTS_IN, TURNS_IN, turns)
  const ampsIn = current(WATTS, VOLTS_IN)
  const ampsOut = current(WATTS, volts)

  return (
    <Figure
      caption="Two coils of wire share one iron ring. The wires never touch. The dashed line is the magnetism that carries the power across. An invented transformer with few turns, one phase and no losses."
      controls={
        <>
          <Slider label="turns on the second coil" value={turns} onChange={setTurns} min={1} max={75} step={1} digits={0} color={C.amber} />
          <Divider />
          <Readout label="turns on the first coil" value={TURNS_IN} color={C.blue} />
          <Readout label="voltage out" value={`${fmt(volts)} V`} color={C.amber} />
          <Readout label="current out" value={`${fmt(ampsOut)} A`} />
          <Readout label="power in and out" value="100 kW" />
        </>
      }
    >
      <svg
        viewBox="0 0 360 240"
        role="img"
        aria-label={`${TURNS_IN} turns in and ${turns} turns out turn 10,000 volts into ${fmt(volts)} volts`}
      >
        <rect x={104} y={38} width={152} height={160} rx={6} fill="none" stroke={C.faint} strokeWidth={26} />
        <rect x={104} y={38} width={152} height={160} rx={6} fill="none" stroke={C.violet} strokeWidth={2} strokeDasharray="6 5" />
        <path d={`M8 ${TOP}H84M8 ${TOP + COIL}H84`} stroke={C.blue} strokeWidth={wire(ampsIn)} />
        <path d={`M276 ${TOP}H352M276 ${TOP + COIL}H352`} stroke={C.amber} strokeWidth={wire(ampsOut)} />
        <Coil x={104} turns={TURNS_IN} width={wire(ampsIn)} color={C.blue} />
        <Coil x={256} turns={turns} width={wire(ampsOut)} color={C.amber} />
        <text className="viz-text" x={8} y={112}>
          10,000 V
        </text>
        <text className="viz-text" x={8} y={130}>
          {fmt(ampsIn)} A
        </text>
        <text className="viz-text" x={352} y={112} textAnchor="end">
          {fmt(volts)} V
        </text>
        <text className="viz-text" x={352} y={130} textAnchor="end">
          {fmt(ampsOut)} A
        </text>
        <text className="viz-text" x={180} y={122} textAnchor="middle">
          iron ring
        </text>
        <text className="viz-text" x={104} y={232} textAnchor="middle">
          {TURNS_IN} turns
        </text>
        <text className="viz-text" x={256} y={232} textAnchor="middle">
          {turns} {turns === 1 ? 'turn' : 'turns'}
        </text>
      </svg>
    </Figure>
  )
}
