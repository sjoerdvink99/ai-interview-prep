import { useState } from 'react'
import { FEED_LIMIT_KW, shareFeeds } from '../../lib/power'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Rack } from './Rack'

const STATES = ['both feeds work', 'feed A fails'] as const
const BASE = 200
const SCALE = 8

function Feed({ side, kw, state }: { side: 'A' | 'B'; kw: number; state: 'ok' | 'dead' | 'tripped' }) {
  const left = side === 'A'
  const x = left ? 34 : 296
  const color = state === 'tripped' ? C.rose : C.amber
  const works = state === 'ok'
  return (
    <g>
      <rect x={x} y={BASE - 20 * SCALE} width={30} height={20 * SCALE} rx={3} fill="var(--surface-2)" />
      <rect x={x} y={BASE - kw * SCALE} width={30} height={kw * SCALE} rx={3} fill={color} opacity={0.65} />
      <line x1={x - 6} x2={x + 36} y1={BASE - FEED_LIMIT_KW * SCALE} y2={BASE - FEED_LIMIT_KW * SCALE} stroke={C.rose} strokeWidth={2.5} />
      <path
        d={left ? 'M64 170H140' : 'M296 170H220'}
        stroke={works ? C.amber : C.faint}
        strokeWidth={works ? 2 + kw * 1.1 : 3}
        strokeDasharray={works ? undefined : '5 5'}
      />
      {!works && <path d="M-8 -8L8 8M8 -8L-8 8" transform={`translate(${left ? 102 : 258} 170)`} stroke={C.rose} strokeWidth={4} />}
      <text className="viz-text" x={x + 15} y={28} textAnchor="middle">
        feed {side}
      </text>
      <text className="viz-text" x={x + 15} y={218} textAnchor="middle">
        {kw.toFixed(1)} kW
      </text>
      <text className="viz-text" x={left ? 74 : 286} y={BASE - FEED_LIMIT_KW * SCALE + 4} textAnchor={left ? 'start' : 'end'}>
        limit
      </text>
    </g>
  )
}

export function TwoFeedsViz() {
  const [state, setState] = useState<(typeof STATES)[number]>('both feeds work')
  const [load, setLoad] = useState(8)
  const works = state === 'both feeds work'
  const { a, b, tripped } = shareFeeds(load, works)

  return (
    <Figure
      caption="A rack with two power feeds. The bars show how much each one carries. The rose line is the most a feed can carry before its breaker opens, 10 kW in this example."
      controls={
        <>
          <ControlLabel>What happens</ControlLabel>
          <Segmented options={STATES} value={state} onChange={setState} />
          <Slider label="load of the rack (kW)" value={load} onChange={setLoad} min={2} max={20} step={1} digits={0} color={C.violet} />
          <Divider />
          <Readout label="on feed A" value={`${a.toFixed(1)} kW`} color={C.amber} />
          <Readout label="on feed B" value={`${b.toFixed(1)} kW`} color={C.amber} />
          <Readout
            label="rack if one feed fails"
            value={load <= FEED_LIMIT_KW ? 'stays on' : 'goes dark'}
            color={load <= FEED_LIMIT_KW ? C.aqua : C.rose}
          />
        </>
      }
    >
      <svg viewBox="0 0 360 240" role="img" aria-label={tripped ? 'Feed B is overloaded and the rack is dark' : 'The rack is powered'}>
        <Feed side="A" kw={a} state={works ? 'ok' : 'dead'} />
        <Feed side="B" kw={b} state={tripped ? 'tripped' : 'ok'} />
        <Rack x={140} y={40} width={80} height={164} units={9} on={!tripped} />
        <text className="viz-text" x={180} y={226} textAnchor="middle">
          {tripped ? 'dark' : 'running'}
        </text>
      </svg>
    </Figure>
  )
}
