import { useState } from 'react'
import { formatDuration } from '../../lib/units'
import { Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const EVENTS = [
  { name: 'One GPU clock tick', seconds: 5e-10 },
  { name: 'First byte from GPU memory', seconds: 3.5e-7 },
  { name: 'Message to a GPU in the same server', seconds: 3e-6 },
  { name: 'Message to another server', seconds: 5e-6 },
  { name: 'First byte from an SSD', seconds: 1e-4 },
  { name: 'Message across a continent', seconds: 3.5e-2 },
  { name: 'Load a 70B model from an SSD', seconds: 20 },
  { name: 'Llama 3.1 405B training (derived)', seconds: 78 * 86_400 },
]

const TICKS = [
  { seconds: 1e-9, label: '1 ns' },
  { seconds: 1e-6, label: '1 µs' },
  { seconds: 1e-3, label: '1 ms' },
  { seconds: 1, label: '1 s' },
  { seconds: 3600, label: '1 h' },
]

const SLOWDOWN = 1e9
const W = 460
const ROW = 42
const START = -10
const END = 7

const x = (seconds: number) => ((Math.log10(seconds) - START) / (END - START)) * W

export function TimeLadderViz() {
  const [mode, setMode] = useState<'real' | 'slow'>('real')
  const slow = mode === 'slow'
  const height = EVENTS.length * ROW + 26

  return (
    <Figure caption="Each labeled step to the right is a thousand times longer, up to one second. The slowed-down view stretches every time by a billion, so that one nanosecond takes one second. The training time is a derived number. Meta reports 30.84 million GPU hours for Llama 3.1 405B, and the bar spreads them over 16,384 GPUs that never stop.">
      <div className="figure-stack">
        <Segmented
          options={[
            { value: 'real', label: 'Real time' },
            { value: 'slow', label: 'If 1 ns took 1 second' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <svg
          className="time-ladder"
          viewBox={`0 0 ${W} ${height}`}
          role="img"
          aria-label="Durations in AI systems from a clock tick to a training run"
        >
          {TICKS.map((t) => (
            <g key={t.label}>
              <line x1={x(t.seconds)} x2={x(t.seconds)} y1={0} y2={height - 20} stroke="var(--grid)" />
              <text className="viz-text" x={x(t.seconds)} y={height - 4} textAnchor="middle">
                {slow ? formatDuration(t.seconds * SLOWDOWN) : t.label}
              </text>
            </g>
          ))}
          {EVENTS.map((e, i) => (
            <g key={e.name} transform={`translate(0 ${i * ROW})`}>
              <text className="viz-word" x={0} y={15} fill={C.ink}>
                {e.name}
              </text>
              <text className="viz-word" x={W} y={15} textAnchor="end" fill={C.violet}>
                {formatDuration(e.seconds * (slow ? SLOWDOWN : 1))}
              </text>
              <rect x={0} y={21} width={x(e.seconds)} height={10} rx={4} fill={C.violet} />
            </g>
          ))}
        </svg>
      </div>
    </Figure>
  )
}
