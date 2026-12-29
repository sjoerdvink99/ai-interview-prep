import { useState } from 'react'
import { stepPower } from '../../lib/power'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const MODES = ['in step', 'on their own'] as const
const OFFSETS = [0, 0.37, 0.71, 0.13, 0.55, 0.9, 0.24, 0.64, 0.46, 0.05, 0.82, 0.31]
const COLUMNS = 84
const STEPS_SHOWN = 3
const LEFT = 8
const CELL = 344 / COLUMNS
const ROW = 10
const PLOT_TOP = 172
const PLOT = 80

export function StepTogetherViz() {
  const [mode, setMode] = useState<(typeof MODES)[number]>('in step')
  const [wait, setWait] = useState(25)
  const [waitPower, setWaitPower] = useState(40)
  const powers = OFFSETS.map((offset) =>
    Array.from({ length: COLUMNS }, (_, i) =>
      stepPower((i / COLUMNS) * STEPS_SHOWN + (mode === 'in step' ? 0 : offset), wait / 100, waitPower / 100),
    ),
  )
  const totals = Array.from({ length: COLUMNS }, (_, i) => powers.reduce((sum, row) => sum + row[i], 0))
  const [low, high] = [Math.min(...totals), Math.max(...totals)]
  const y = (total: number) => PLOT_TOP + PLOT - (total / OFFSETS.length) * PLOT
  const line = totals
    .map((total, i) => `${i ? 'L' : 'M'}${(LEFT + i * CELL).toFixed(1)} ${y(total).toFixed(1)}H${(LEFT + (i + 1) * CELL).toFixed(1)}`)
    .join('')

  return (
    <Figure
      caption="Each row is a group of 1,000 GPUs over three training steps. Full violet means computing and faint violet means waiting. The amber line adds up all 12,000. Each GPU is given 1 kW while it computes, an invented round number."
      controls={
        <>
          <ControlLabel>How the GPUs work</ControlLabel>
          <Segmented options={MODES} value={mode} onChange={setMode} />
          <Slider label="time spent waiting (%)" value={wait} onChange={setWait} min={5} max={50} step={5} digits={0} />
          <Slider
            label="power while waiting (%)"
            value={waitPower}
            onChange={setWaitPower}
            min={20}
            max={100}
            step={5}
            digits={0}
            color={C.violet}
          />
          <Divider />
          <Readout label="highest draw" value={`${high.toFixed(1)} MW`} color={C.amber} />
          <Readout label="lowest draw" value={`${low.toFixed(1)} MW`} />
          <Readout label="swing" value={`${(high - low).toFixed(1)} MW`} color={C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 360 260" role="img" aria-label={`The total swings by ${(high - low).toFixed(1)} megawatts`}>
        <text className="viz-text" x={LEFT} y={14}>
          12 groups of GPUs
        </text>
        {powers.map((row, r) =>
          row.map((power, i) => (
            <rect
              key={`${r}-${i}`}
              x={LEFT + i * CELL}
              y={22 + r * ROW}
              width={CELL + 0.3}
              height={ROW - 2}
              fill={C.violet}
              opacity={power === 1 ? 0.85 : 0.18}
            />
          )),
        )}
        <text className="viz-text" x={LEFT} y={PLOT_TOP - 8}>
          total power
        </text>
        <path d={`${line}V${PLOT_TOP + PLOT}H${LEFT}Z`} fill={C.amber} opacity={0.25} />
        <path d={line} fill="none" stroke={C.amber} strokeWidth={2.5} />
        <line x1={LEFT} x2={352} y1={PLOT_TOP + PLOT} y2={PLOT_TOP + PLOT} stroke={C.faint} />
      </svg>
    </Figure>
  )
}
