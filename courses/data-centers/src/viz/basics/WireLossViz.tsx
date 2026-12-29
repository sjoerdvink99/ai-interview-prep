import { useState } from 'react'
import { wireLoss, current } from '../../lib/electricity'
import { fmtPower } from '../../lib/facility'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const VOLTAGES = ['54', '230', '400', '800'] as const
const OHMS = 0.01
const W = 360
const H = 210
const MAX_LOSS_SHARE = 0.4

export function WireLossViz() {
  const [volts, setVolts] = useState<(typeof VOLTAGES)[number]>('230')
  const [kw, setKw] = useState(120)
  const watts = kw * 1000
  const amps = current(watts, Number(volts))
  const loss = wireLoss(watts, Number(volts), OHMS)
  const share = loss / watts
  const glow = Math.min(1, share / MAX_LOSS_SHARE)

  return (
    <Figure
      caption="The same power goes through the same cable at four voltages. The cable has an invented resistance of 0.01 ohm. The rose glow is power that turns into heat before it arrives."
      controls={
        <>
          <ControlLabel>Voltage (V)</ControlLabel>
          <Segmented options={VOLTAGES} value={volts} onChange={setVolts} />
          <Slider label="power to the rack (kW)" value={kw} onChange={setKw} min={10} max={120} step={5} digits={0} color={C.amber} />
          <Divider />
          <Readout label="current" value={`${Math.round(amps).toLocaleString('en-US')} A`} color={C.aqua} />
          <Readout label="lost as heat" value={fmtPower(loss / 1000)} color={C.rose} />
          <Readout label="lost per 100 W" value={`${(share * 100).toFixed(share < 0.01 ? 2 : 1)} W`} />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${kw} kilowatts at ${volts} volts loses ${fmtPower(loss / 1000)} in the cable`}
      >
        <rect x={4} y={60} width={72} height={90} rx={8} fill="var(--surface-2)" stroke={C.amber} strokeWidth={2} />
        <text className="viz-text" x={40} y={110} textAnchor="middle">
          source
        </text>
        <line x1={76} x2={284} y1={105} y2={105} stroke={C.rose} strokeWidth={14 + glow * 40} opacity={0.1 + glow * 0.5} />
        <line x1={76} x2={284} y1={105} y2={105} stroke={C.ink} strokeWidth={10} />
        <line x1={76} x2={284} y1={105} y2={105} stroke={C.amber} strokeWidth={5} />
        <rect x={284} y={40} width={72} height={130} rx={6} fill="var(--surface-2)" stroke={C.violet} strokeWidth={2} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={292} y={50 + i * 19} width={56} height={13} rx={2} fill={C.violet} opacity={0.35} />
        ))}
        <text className="viz-text" x={320} y={190} textAnchor="middle">
          rack
        </text>
        <text className="viz-text" x={180} y={48} textAnchor="middle">
          {Math.round(amps).toLocaleString('en-US')} A in the cable
        </text>
        <text className="viz-text" x={180} y={172} textAnchor="middle" fill={C.rose}>
          {fmtPower(loss / 1000)} becomes heat
        </text>
      </svg>
    </Figure>
  )
}
