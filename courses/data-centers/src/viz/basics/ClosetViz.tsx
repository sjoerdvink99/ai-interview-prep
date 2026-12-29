import { useState } from 'react'
import { fmtPower } from '../../lib/facility'
import { airWarming } from '../../lib/heat'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const CLOSET_M3 = 30
const SERVER_KW = 0.5
const START = 20
const HOT = 60
const MAX_SERVERS = 20

export function ClosetViz() {
  const [servers, setServers] = useState(10)
  const [seconds, setSeconds] = useState(0)
  const kw = servers * SERVER_KW
  const temperature = START + airWarming(kw, seconds, CLOSET_M3)
  const heat = Math.min(1, (temperature - START) / (HOT - START))
  const shown = temperature >= HOT ? `${HOT}+` : temperature.toFixed(0)

  return (
    <Figure
      caption="A closed closet with 30 cubic meters of air and servers of 500 W each, an invented example. It counts only the air. Real walls soak up some heat, so a real closet warms more slowly."
      controls={
        <>
          <Slider label="servers" value={servers} onChange={setServers} min={1} max={MAX_SERVERS} step={1} digits={0} color={C.violet} />
          <Slider label="seconds since the door closed" value={seconds} onChange={setSeconds} min={0} max={300} step={6} digits={0} />
          <Divider />
          <Readout label="heat" value={fmtPower(kw)} color={C.rose} />
          <Readout label="kettles of 2 kW" value={(kw / 2).toFixed(1)} />
          <Readout label="air" value={`${shown} °C`} />
        </>
      }
    >
      <svg viewBox="0 0 360 230" role="img" aria-label={`${servers} servers, air at ${shown} degrees`}>
        <rect x={50} y={20} width={260} height={180} fill={C.blue} opacity={0.15 * (1 - heat)} />
        <rect x={50} y={20} width={260} height={180} fill={C.rose} opacity={heat * 0.55} />
        <rect x={50} y={20} width={260} height={180} fill="none" stroke={C.ink} strokeWidth={3} />
        <path d="M310 80V200" stroke="var(--surface)" strokeWidth={5} />
        <rect x={304} y={80} width={9} height={120} fill="var(--surface-2)" stroke={C.ink} strokeWidth={1.5} />
        {[0, 1].map((column) => (
          <rect key={column} x={70 + column * 62} y={64} width={54} height={134} rx={3} fill="var(--surface-2)" stroke={C.muted} />
        ))}
        {Array.from({ length: servers }, (_, i) => (
          <rect
            key={i}
            x={75 + Math.floor(i / 10) * 62}
            y={184 - (i % 10) * 13}
            width={44}
            height={10}
            rx={2}
            fill={C.violet}
            opacity={0.75}
          />
        ))}
        <rect x={232} y={52} width={14} height={106} rx={7} fill="var(--surface)" stroke={C.ink} strokeWidth={1.5} />
        <rect x={236} y={150 - 92 * heat} width={6} height={14 + 92 * heat} rx={3} fill={C.rose} />
        <circle cx={239} cy={168} r={12} fill={C.rose} stroke={C.ink} strokeWidth={1.5} />
        <text className="viz-text" x={256} y={110} style={{ fill: C.ink }}>
          {shown} °C
        </text>
        <text className="viz-text" x={180} y={220} textAnchor="middle">
          {servers} {servers === 1 ? 'server' : 'servers'}, door closed
        </text>
      </svg>
    </Figure>
  )
}
