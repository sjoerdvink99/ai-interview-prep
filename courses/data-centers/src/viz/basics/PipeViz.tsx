import { useState } from 'react'
import { fmtPower } from '../../lib/facility'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 360
const H = 250
const FLOOR = 220
const MAX_VOLTS = 400
const MAX_AMPS = 32

export function PipeViz() {
  const [volts, setVolts] = useState(230)
  const [amps, setAmps] = useState(9)
  const level = 20 + (volts / MAX_VOLTS) * 140
  const flow = 3 + (amps / MAX_AMPS) * 27
  const reach = 40 + (volts / MAX_VOLTS) * 100
  const pipe = FLOOR - 34

  return (
    <Figure
      caption="Electricity drawn as water. The height of the water is the voltage and pushes. The width of the stream is the current and flows. Power is the two multiplied."
      controls={
        <>
          <Slider label="voltage (V)" value={volts} onChange={setVolts} min={12} max={MAX_VOLTS} step={1} digits={0} color={C.blue} />
          <Slider label="current (A)" value={amps} onChange={setAmps} min={1} max={MAX_AMPS} step={0.5} digits={1} color={C.aqua} />
          <Divider />
          <Readout label="power" value={fmtPower((volts * amps) / 1000)} color={C.amber} />
          <Readout label="kettles of 2 kW" value={((volts * amps) / 2000).toFixed(1)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A tank with ${volts} volts of pressure and a stream of ${amps} amps`}>
        <rect x={44} y={FLOOR - level} width={120} height={level} fill={C.blue} opacity={0.35} />
        <path d={`M44 40V${FLOOR}H164V${pipe + flow / 2}M164 ${pipe - flow / 2}V40`} fill="none" stroke={C.ink} strokeWidth={3} />
        <path
          d={`M164 ${pipe}H190Q${190 + reach * 0.7} ${pipe} ${190 + reach} ${FLOOR}`}
          fill="none"
          stroke={C.aqua}
          strokeWidth={flow}
          strokeLinecap="butt"
        />
        <line x1={10} x2={W - 10} y1={FLOOR} y2={FLOOR} stroke={C.muted} />
        <path d={`M30 ${FLOOR}V${FLOOR - level}M24 ${FLOOR - level}H36`} stroke={C.blue} strokeWidth={2} fill="none" />
        <text className="viz-text" x={44} y={24}>
          push is {volts} V
        </text>
        <text className="viz-text" x={204} y={pipe - 28}>
          flow is {amps} A
        </text>
      </svg>
    </Figure>
  )
}
