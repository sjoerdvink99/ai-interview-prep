import { useState } from 'react'
import { fmtDuration, pairDowntime } from '../../lib/reliability'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Label } from './parts'

const EACH = 0.99
const W = 360
const SCALE_HOURS = 20
const BAR = { x: 10, y: 198, width: 340 }

function Generator({ x, name }: { x: number; name: string }) {
  return (
    <g>
      <rect x={x} y={34} width={84} height={46} rx={5} fill="var(--surface-2)" stroke={C.amber} strokeWidth={2} />
      <path d={`M${x + 66} 34V20H${x + 76}`} fill="none" stroke={C.muted} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={x + 10 + i * 7} x2={x + 10 + i * 7} y1={68} y2={74} stroke={C.muted} strokeWidth={2} />
      ))}
      <Label x={x + 40} y={58}>
        {name}
      </Label>
    </g>
  )
}

export function SharedCauseViz() {
  const [percent, setPercent] = useState(10)
  const { byChance, shared } = pairDowntime(EACH, percent / 100)
  const width = (hours: number) => (hours / SCALE_HOURS) * BAR.width
  const glow = percent / 20

  return (
    <Figure
      caption="Two generators drink from the same tank. Each one works 99% of the time. The bar shows how long both are down per year. The numbers are invented for the example."
      controls={
        <>
          <Slider
            label="failures that hit both (%)"
            value={percent}
            onChange={setPercent}
            min={0}
            max={20}
            step={1}
            digits={0}
            color={C.rose}
          />
          <Divider />
          <Readout label="both by bad luck" value={fmtDuration(byChance)} color={C.amber} />
          <Readout label="both by one cause" value={shared > 0 ? fmtDuration(shared) : 'none'} color={C.rose} />
          <Readout label="total per year" value={fmtDuration(byChance + shared)} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 250`} role="img" aria-label={`Both generators are down ${fmtDuration(byChance + shared)} a year`}>
        <path d="M82 80V112H278V80M180 112V126" fill="none" stroke={C.muted} strokeWidth={4} />
        <path d="M82 80V112H278V80M180 112V126" fill="none" stroke={C.rose} strokeWidth={4} opacity={glow} />
        <Generator x={40} name="gen 1" />
        <Generator x={236} name="gen 2" />
        <rect x={120} y={126} width={120} height={36} rx={18} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
        <rect x={120} y={126} width={120} height={36} rx={18} fill={C.rose} opacity={0.4 * glow} />
        <Label x={180} y={148}>
          one fuel tank
        </Label>
        <Label x={BAR.x} y={BAR.y - 8} anchor="start">
          hours per year with no backup
        </Label>
        <rect {...BAR} height={20} rx={4} fill="var(--surface-2)" />
        <rect x={BAR.x} y={BAR.y} width={Math.max(1, width(byChance))} height={20} fill={C.amber} />
        <rect x={BAR.x + Math.max(1, width(byChance))} y={BAR.y} width={width(shared)} height={20} fill={C.rose} />
        {[0, 5, 10, 15, 20].map((hours) => (
          <Label
            key={hours}
            x={BAR.x + width(hours)}
            y={BAR.y + 36}
            anchor={hours === 0 ? 'start' : hours === SCALE_HOURS ? 'end' : 'middle'}
          >
            {hours}
          </Label>
        ))}
      </svg>
    </Figure>
  )
}
