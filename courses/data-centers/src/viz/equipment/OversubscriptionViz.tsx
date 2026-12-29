import { useState } from 'react'
import { range } from '@core/lib/math'
import { uplinkShare } from '../../lib/network'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SERVER_GBPS = 25
const UPLINK_GBPS = 100
const MAX_SERVERS = 40
const CENTER = 180
const PIPE = 0.26
const gbps = (value: number) => `${value.toLocaleString('en-US')} Gb/s`

export function OversubscriptionViz() {
  const [servers, setServers] = useState(40)
  const [uplinks, setUplinks] = useState(4)
  const { down, up, ratio, perServer } = uplinkShare(servers, SERVER_GBPS, uplinks, UPLINK_GBPS)
  const downHalf = (down * PIPE) / 2
  const upHalf = (up * PIPE) / 2

  return (
    <Figure
      caption="One leaf switch. The lower pipe is as wide as all its servers together, at 25 Gb/s each. The upper pipe is as wide as its cables to the spines, at 100 Gb/s each. The speeds are examples."
      controls={
        <>
          <Slider
            label="servers in the rack"
            value={servers}
            onChange={setServers}
            min={10}
            max={MAX_SERVERS}
            step={2}
            digits={0}
            color={C.violet}
          />
          <Slider
            label="cables to the spines"
            value={uplinks}
            onChange={setUplinks}
            min={2}
            max={10}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="oversubscription" value={`${ratio.toFixed(1)} to 1`} color={ratio > 1 ? C.rose : C.aqua} />
          <Readout label="each server gets" value={gbps(Math.round(perServer * 10) / 10)} />
        </>
      }
    >
      <svg viewBox="0 0 360 250" role="img" aria-label={`Servers can send ${gbps(down)} and the spines can take ${gbps(up)}`}>
        <text className="viz-text" x={CENTER} y={14} textAnchor="middle">
          room to the spines {gbps(up)}
        </text>
        <rect x={CENTER - upHalf} y={24} width={upHalf * 2} height={70} fill={C.orange} opacity={0.3} />
        {range(uplinks).map((i) => {
          const x = CENTER - upHalf + (i + 0.5) * UPLINK_GBPS * PIPE
          return <path key={i} d={`M${x} 90V32m-5 7l5 -7l5 7`} stroke={C.orange} strokeWidth={2.5} fill="none" />
        })}
        <rect x={CENTER - 140} y={94} width={280} height={28} rx={5} fill={C.orange} />
        <text x={CENTER} y={113} fontSize={13} fontWeight={600} textAnchor="middle" fill="var(--surface)">
          leaf switch
        </text>
        <rect x={CENTER - downHalf} y={122} width={downHalf * 2} height={62} fill={C.violet} opacity={0.3} />
        {range(servers).map((i) => {
          const x = CENTER - downHalf + (i + 0.5) * SERVER_GBPS * PIPE
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={126} y2={184} stroke={C.violet} strokeWidth={1.5} />
              <rect x={x - 2.4} y={184} width={4.8} height={24} rx={1} fill={C.violet} />
            </g>
          )
        })}
        <text className="viz-text" x={CENTER} y={230} textAnchor="middle">
          {servers} servers can send {gbps(down)}
        </text>
      </svg>
    </Figure>
  )
}
