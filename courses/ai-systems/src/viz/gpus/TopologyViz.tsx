import { useState } from 'react'
import { fmtBytes } from '../../lib/hardware'
import { range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const SYSTEMS = {
  'H100 HGX': { nvlink: 450, scaleOut: 50, rack: false },
  'B200 HGX': { nvlink: 900, scaleOut: 50, rack: false },
  'GB200 NVL72': { nvlink: 900, scaleOut: 900, rack: true },
}

type System = keyof typeof SYSTEMS

const W = 460
const H = 230
const NODE_W = 190
const NODES = [20, 250]

const gpuAt = (g: number) => {
  const node = Math.floor(g / 8)
  const i = g % 8
  return { x: NODES[node] + 22 + (i % 4) * 46, y: i < 4 ? 62 : 166, node }
}

const switchAt = (node: number) => ({ x: NODES[node] + NODE_W / 2, y: 114 })

export function TopologyViz() {
  const [system, setSystem] = useState<System>('H100 HGX')
  const [target, setTarget] = useState(5)
  const [logBytes, setLogBytes] = useState(9)
  const spec = SYSTEMS[system]
  const bytes = 10 ** logBytes
  const cross = gpuAt(target).node !== 0
  const bandwidth = cross ? spec.scaleOut : spec.nvlink
  const seconds = bytes / (bandwidth * 1e9)
  const [a, b] = [gpuAt(0), gpuAt(target)]
  const [sa, sb] = [switchAt(0), switchAt(b.node)]

  return (
    <Figure
      caption="Two 8-GPU servers. Inside each, every GPU reaches every other through NVLink switches (violet). Between servers, traffic leaves through a network card onto InfiniBand, about 9× slower than NVLink on an H100. In a GB200 NVL72 rack, 72 GPUs share one NVLink domain, so the boundary moves. Times use the line rate of each link, so real copies take longer. Click any GPU to send it data from GPU 0."
      controls={
        <>
          <Formula>{'t = n / \\beta_{\\text{slowest link}}'}</Formula>
          <Segmented options={Object.keys(SYSTEMS) as System[]} value={system} onChange={setSystem} />
          <Slider
            label="\log_{10} n \text{ (bytes)}"
            value={logBytes}
            onChange={setLogBytes}
            min={6}
            max={11}
            step={0.1}
            digits={1}
            color={C.violet}
          />
          <Divider />
          <Readout label="n" value={fmtBytes(bytes)} />
          <Readout label="\text{path}" value={cross ? (spec.rack ? 'NVLink (rack)' : 'InfiniBand') : 'NVLink'} color={C.violet} />
          <Readout label="\beta \text{ (GB/s, one way)}" value={bandwidth} />
          <Readout label="t" value={seconds < 1 ? `${(seconds * 1e3).toPrecision(3)} ms` : `${seconds.toPrecision(3)} s`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        {NODES.map((x, n) => (
          <g key={n}>
            <rect
              x={x}
              y={20}
              width={NODE_W}
              height={190}
              rx={10}
              fill="none"
              stroke={C.faint}
              strokeDasharray={spec.rack ? '4 4' : undefined}
            />
            <text className="viz-text" x={x + 8} y={34}>
              {spec.rack ? `tray group ${n + 1}` : `server ${n + 1}`}
            </text>
            <rect x={switchAt(n).x - 34} y={switchAt(n).y - 11} width={68} height={22} rx={5} fill="var(--surface-2)" stroke={C.violet} />
            <text className="viz-text" x={switchAt(n).x} y={switchAt(n).y + 4} textAnchor="middle">
              NVSwitch
            </text>
          </g>
        ))}
        <line
          x1={NODES[0] + NODE_W}
          x2={NODES[1]}
          y1={114}
          y2={114}
          stroke={C.violet}
          strokeWidth={cross ? 4 : 1.5}
          strokeDasharray={spec.rack ? undefined : '6 4'}
        />
        <text className="viz-text" x={(NODES[0] + NODE_W + NODES[1]) / 2} y={104} textAnchor="middle">
          {spec.rack ? 'NVLink' : 'IB'}
        </text>
        {range(16).map((g) => {
          const p = gpuAt(g)
          return <line key={`l${g}`} x1={p.x} y1={p.y} x2={switchAt(p.node).x} y2={switchAt(p.node).y} stroke={C.faint} strokeWidth={1} />
        })}
        <polyline
          points={(cross ? [a, sa, { x: NODES[0] + NODE_W, y: 114 }, { x: NODES[1], y: 114 }, sb, b] : [a, sa, b])
            .map((p) => `${p.x},${p.y}`)
            .join(' ')}
          fill="none"
          stroke={C.violet}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        {range(16).map((g) => {
          const p = gpuAt(g)
          const role = g === 0 ? 'source' : g === target ? 'target' : 'idle'
          return (
            <g key={g} className="clickable" onClick={() => g !== 0 && setTarget(g)}>
              <rect
                x={p.x - 18}
                y={p.y - 14}
                width={36}
                height={28}
                rx={5}
                fill={role === 'idle' ? 'var(--surface)' : `color-mix(in srgb, ${C.blue} 18%, var(--surface))`}
                stroke={role === 'idle' ? C.faint : C.blue}
                strokeWidth={role === 'idle' ? 1 : 2}
              />
              <text className="viz-text" x={p.x} y={p.y + 4} textAnchor="middle">
                {g}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
