import { useState } from 'react'
import { CLUSTER, CLUSTER_AVERAGE_MW, clusterLoad, smoothWithBattery, smoothWithFloor, swing } from '../../lib/power'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODES = ['nothing', 'power floor', 'battery'] as const
const STEPS_SHOWN = 4
const SAMPLES = 120
const MAX_KWH = 30
const TOP = 26
const PLOT = 130
const y = (mw: number) => TOP + PLOT - (mw / 110) * PLOT
const x = (i: number, count: number) => 8 + (i / count) * 344
const sum = (series: readonly number[]) => series.reduce((total, value) => total + value, 0)
const line = (series: readonly number[], toY: (value: number) => number) =>
  series.map((value, i) => `${i ? 'L' : 'M'}${x(i, series.length).toFixed(1)} ${toY(value).toFixed(1)}`).join('') + 'H352'

export function SmoothingViz() {
  const [mode, setMode] = useState<(typeof MODES)[number]>('nothing')
  const [seconds, setSeconds] = useState(2)
  const [floor, setFloor] = useState(80)
  const [capacity, setCapacity] = useState(3)
  const { load, dt } = clusterLoad(seconds, STEPS_SHOWN, SAMPLES)
  const battery = smoothWithBattery(load, dt, CLUSTER_AVERAGE_MW, capacity)
  const grid = mode === 'battery' ? battery.map((point) => point.grid) : mode === 'power floor' ? smoothWithFloor(load, floor) : load
  const wasted = sum(grid) / sum(load) - 1

  return (
    <Figure
      caption="A cluster that draws 100 MW while it computes and 40 MW while it waits. Violet is what the GPUs need. Amber is what the grid sees. The battery loses nothing in this simple model."
      controls={
        <>
          <ControlLabel>What evens it out</ControlLabel>
          <Segmented options={MODES} value={mode} onChange={setMode} />
          <Slider label="length of a training step (s)" value={seconds} onChange={setSeconds} min={1} max={8} step={1} digits={0} />
          {mode === 'power floor' && (
            <Slider
              label="power floor (MW)"
              value={floor}
              onChange={setFloor}
              min={CLUSTER.waitMW}
              max={CLUSTER.peakMW}
              step={5}
              digits={0}
              color={C.rose}
            />
          )}
          {mode === 'battery' && (
            <Slider
              label="battery size (kWh)"
              value={capacity}
              onChange={setCapacity}
              min={0}
              max={MAX_KWH}
              step={0.5}
              digits={1}
              color={C.aqua}
            />
          )}
          <Divider />
          <Readout label="swing seen by the grid" value={`${Math.round(swing(grid))} MW`} color={C.amber} />
          <Readout label="extra energy burned" value={mode === 'power floor' ? `${(wasted * 100).toFixed(0)}%` : '0%'} color={C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 360 240" role="img" aria-label={`With ${mode}, the grid sees a swing of ${Math.round(swing(grid))} megawatts`}>
        <text className="viz-text" x={8} y={14}>
          power over four training steps
        </text>
        {mode === 'power floor' && <path d={`${line(grid, y)}V${y(0)}H8Z`} fill={C.rose} opacity={0.25} />}
        <path
          d={`${line(load, y)}V${y(0)}H8Z`}
          fill={mode === 'power floor' ? 'var(--surface)' : C.violet}
          opacity={mode === 'power floor' ? 1 : 0.14}
        />
        <path d={line(load, y)} fill="none" stroke={C.violet} strokeWidth={2} />
        <path d={line(grid, y)} fill="none" stroke={C.amber} strokeWidth={3.5} />
        <line x1={8} x2={352} y1={y(0)} y2={y(0)} stroke={C.faint} />
        {mode === 'battery' ? (
          <g>
            <text className="viz-text" x={8} y={180}>
              energy in the battery
            </text>
            <rect x={8} y={188} width={344} height={44} rx={3} fill="var(--surface-2)" />
            <path
              d={`${line(
                battery.map((point) => point.stored),
                (kwh) => 232 - (kwh / Math.max(capacity, 0.5)) * 44,
              )}V232H8Z`}
              fill={C.aqua}
              opacity={0.55}
            />
          </g>
        ) : (
          <text className="viz-text" x={180} y={206} textAnchor="middle">
            {mode === 'nothing' ? 'the grid sees every step' : 'rose is energy burned for no work'}
          </text>
        )}
      </svg>
    </Figure>
  )
}
