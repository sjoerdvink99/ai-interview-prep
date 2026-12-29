import { useState } from 'react'
import { linspace } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TYPES = ['always converting', 'bypass'] as const
const STATES = ['grid is on', 'grid fails'] as const
const W = 360
const TIMES = linspace(0, 100, 401)
const FAIL_MS = 45
const GAP_MS = 10
const x = (ms: number) => 8 + (ms / 100) * (W - 16)
const wave = (ms: number) => Math.sin((2 * Math.PI * ms) / 20)
const trace = (middle: number, volts: (ms: number) => number) =>
  TIMES.map((ms, i) => `${i ? 'L' : 'M'}${x(ms).toFixed(1)} ${(middle - volts(ms) * 22).toFixed(1)}`).join('')

function Box({
  x: left,
  y,
  width,
  label,
  color,
  live,
}: {
  x: number
  y: number
  width: number
  label: string
  color: string
  live: boolean
}) {
  return (
    <g>
      <rect
        x={left}
        y={y}
        width={width}
        height={32}
        rx={6}
        fill="var(--surface-2)"
        stroke={live ? color : C.faint}
        strokeWidth={live ? 2.5 : 2}
      />
      <text className="viz-text" x={left + width / 2} y={y + 20} textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

export function UpsPathViz() {
  const [type, setType] = useState<(typeof TYPES)[number]>('always converting')
  const [state, setState] = useState<(typeof STATES)[number]>('grid is on')
  const isBypass = type === 'bypass'
  const failed = state === 'grid fails'
  const wire = (live: boolean, color: string = C.amber) => ({
    stroke: live ? color : C.faint,
    strokeWidth: live ? 5 : 2,
    strokeDasharray: live ? undefined : '4 4',
    fill: 'none',
  })
  const inGap = (ms: number) => isBypass && ms >= FAIL_MS && ms < FAIL_MS + GAP_MS

  return (
    <Figure
      caption="Top, the way power takes through the UPS. Bottom, a tenth of a second around a power cut on a 50 Hz grid."
      controls={
        <>
          <ControlLabel>How the UPS runs</ControlLabel>
          <Segmented options={TYPES} value={type} onChange={setType} />
          <ControlLabel>The grid</ControlLabel>
          <Segmented options={STATES} value={state} onChange={setState} />
          <Divider />
          <Readout label="gap at a power cut" value={isBypass ? 'up to 10 ms' : 'none'} color={C.rose} />
          <Readout label="conversions before the rack" value={failed ? 1 : isBypass ? 0 : 2} color={C.amber} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} 300`} role="img" aria-label={`UPS ${type}, ${state}`}>
        <path d="M28 52V22H332V52" {...wire(isBypass && !failed)} />
        <line x1={52} x2={84} y1={68} y2={68} {...wire(!failed)} />
        <line x1={148} x2={212} y1={68} y2={68} {...wire(!failed && !isBypass)} />
        <line x1={276} x2={308} y1={68} y2={68} {...wire(failed || !isBypass)} />
        <path d="M180 116V68" {...wire(true, failed ? C.aqua : C.amber)} />
        {isBypass && !failed && <line x1={148} x2={180} y1={68} y2={68} {...wire(true)} />}
        {failed && <line x1={180} x2={212} y1={68} y2={68} {...wire(true, C.aqua)} />}
        {failed && <line x1={276} x2={308} y1={68} y2={68} {...wire(true, C.aqua)} />}
        <Box x={4} y={52} width={48} label="grid" color={C.amber} live={!failed} />
        <Box x={84} y={52} width={64} label="AC to DC" color={C.amber} live={!failed} />
        <Box x={212} y={52} width={64} label="DC to AC" color={failed ? C.aqua : C.amber} live={failed || !isBypass} />
        <Box x={308} y={52} width={48} label="rack" color={C.violet} live />
        <Box x={148} y={108} width={64} label="battery" color={C.aqua} live />
        <text className="viz-text" x={180} y={14} textAnchor="middle">
          bypass
        </text>
        <text className="viz-text" x={8} y={164}>
          voltage from the grid
        </text>
        <path d={trace(194, (ms) => (ms < FAIL_MS ? wave(ms) : 0))} fill="none" stroke={C.amber} strokeWidth={2.5} />
        <text className="viz-text" x={8} y={234}>
          voltage at the rack
        </text>
        {isBypass && <rect x={x(FAIL_MS)} y={240} width={x(GAP_MS) - x(0)} height={52} fill={C.rose} opacity={0.25} />}
        <path d={trace(266, (ms) => (inGap(ms) ? 0 : wave(ms)))} fill="none" stroke={C.violet} strokeWidth={2.5} />
        <line x1={x(FAIL_MS)} x2={x(FAIL_MS)} y1={170} y2={294} stroke={C.rose} strokeDasharray="4 4" />
        <text className="viz-text" x={x(FAIL_MS) + 5} y={164}>
          grid fails
        </text>
      </svg>
    </Figure>
  )
}
