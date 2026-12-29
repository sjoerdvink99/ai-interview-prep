import { useState } from 'react'
import { downtimeHours, fmtAvailability, fmtDuration, inParallel, inSeries } from '../../lib/reliability'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Chips, Cross, Label, Rack } from './parts'

const LAYOUTS = ['in a row', 'side by side'] as const
const NAMES = ['part 1', 'part 2', 'part 3'] as const
const W = 360
const H = 200
const LEFT = 64
const RIGHT = 296
const MID = 100

const wire = (live: boolean) => ({ stroke: live ? C.amber : C.faint, strokeWidth: live ? 4 : 2.5, fill: 'none' })

export function SwitchesViz() {
  const [layout, setLayout] = useState<(typeof LAYOUTS)[number]>('in a row')
  const [count, setCount] = useState(3)
  const [percent, setPercent] = useState(99)
  const [broken, setBroken] = useState([false, false, false])

  const row = layout === 'in a row'
  const parts = NAMES.slice(0, count)
  const states = broken.slice(0, count)
  const on = row ? !states.includes(true) : states.includes(false)
  const each = parts.map(() => percent / 100)
  const together = row ? inSeries(each) : inParallel(each)
  const slot = (RIGHT - LEFT) / count
  const centers = parts.map((_, i) => (row ? [LEFT + slot * (i + 0.5), MID] : [(LEFT + RIGHT) / 2, MID + (i - (count - 1) / 2) * 60]))
  const liveUntil = states.indexOf(true) === -1 ? count : states.indexOf(true)

  return (
    <Figure
      caption="Power flows from the plug to the server through one, two or three parts. Break a part and see whether the server stays on. The numbers assume that parts break independently."
      controls={
        <>
          <Segmented options={LAYOUTS} value={layout} onChange={setLayout} />
          <Slider label="number of parts" value={count} onChange={setCount} min={1} max={3} step={1} digits={0} />
          <Slider
            label="each part works (%)"
            value={percent}
            onChange={setPercent}
            min={90}
            max={99.9}
            step={0.1}
            digits={1}
            color={C.aqua}
          />
          <ControlLabel>Click to break or repair</ControlLabel>
          <Chips
            options={parts}
            isOn={(name) => broken[NAMES.indexOf(name)]}
            onToggle={(name) => setBroken(broken.map((state, i) => (i === NAMES.indexOf(name) ? !state : state)))}
          />
          <Divider />
          <Readout label="together they work" value={fmtAvailability(together)} color={C.aqua} />
          <Readout label="down per year" value={fmtDuration(downtimeHours(together))} color={C.rose} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${count} parts ${layout}. The server is ${on ? 'on' : 'off'}`}>
        {row ? (
          centers.map(([x], i) => <path key={i} d={`M${i === 0 ? 44 : x - slot} ${MID}H${x}`} {...wire(i <= liveUntil)} />)
        ) : (
          <>
            <path d={`M44 ${MID}H${LEFT + 10}`} {...wire(true)} />
            <path d={`M${RIGHT - 10} ${MID}H316`} {...wire(on)} />
            {centers.map(([x, y], i) => (
              <g key={i}>
                <path d={`M${LEFT + 10} ${MID}V${y}H${x}`} {...wire(true)} />
                <path d={`M${x} ${y}H${RIGHT - 10}V${MID}`} {...wire(!states[i])} />
              </g>
            ))}
          </>
        )}
        {row && <path d={`M${centers[count - 1][0]} ${MID}H316`} {...wire(on)} />}
        <rect x={10} y={MID - 20} width={36} height={40} rx={8} fill="var(--surface-2)" stroke={C.amber} strokeWidth={2} />
        <circle cx={21} cy={MID} r={3} fill={C.ink} />
        <circle cx={35} cy={MID} r={3} fill={C.ink} />
        <Label x={28} y={MID + 38}>
          plug
        </Label>
        {centers.map(([x, y], i) => (
          <g key={i}>
            <rect
              x={x - 28}
              y={y - 18}
              width={56}
              height={36}
              rx={6}
              fill="var(--surface-2)"
              stroke={states[i] ? C.rose : C.aqua}
              strokeWidth={2}
            />
            {states[i] ? (
              <Cross x={x} y={y} />
            ) : (
              <Label x={x} y={y + 4}>
                {NAMES[i]}
              </Label>
            )}
          </g>
        ))}
        <Rack x={316} y={MID - 34} width={34} height={68} on={on} />
        <Label x={333} y={MID + 52} color={on ? C.aqua : C.rose}>
          {on ? 'on' : 'off'}
        </Label>
      </svg>
    </Figure>
  )
}
