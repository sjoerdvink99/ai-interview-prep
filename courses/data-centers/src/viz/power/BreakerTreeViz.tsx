import { useState } from 'react'
import { clearFault, COORDINATED, HASTY_ROW, RACKS, type BreakerId, type FaultPlace } from '../../lib/power'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Rack } from './Rack'

const PLACES: { value: FaultPlace | 'none'; label: string }[] = [
  { value: 'none', label: 'none' },
  { value: 'rack', label: 'rack' },
  { value: 'row', label: 'row' },
  { value: 'main', label: 'main' },
]
const SETTINGS = ['set well', 'row too quick'] as const
const NAMES = { main: 'main breaker', rowA: 'row breaker', rowB: 'row breaker' }
const RACK_X = [36, 86, 136, 224, 274, 324]
const FAULT_AT: Record<FaultPlace, [number, number]> = { rack: [86, 190], row: [61, 134], main: [125, 72] }

function Breaker({ x, y, open }: { x: number; y: number; open: boolean }) {
  return (
    <g>
      <rect
        x={x - 9}
        y={y - 10}
        width={18}
        height={20}
        rx={3}
        fill="var(--surface)"
        stroke={open ? C.rose : C.aqua}
        strokeWidth={open ? 2.5 : 2}
      />
      <line x1={x} y1={y + 7} x2={open ? x + 6 : x} y2={open ? y - 4 : y - 7} stroke={open ? C.rose : C.aqua} strokeWidth={3} />
    </g>
  )
}

export function BreakerTreeViz() {
  const [place, setPlace] = useState<FaultPlace | 'none'>('none')
  const [setting, setSetting] = useState<(typeof SETTINGS)[number]>('set well')
  const result = place === 'none' ? undefined : clearFault(place, setting === 'set well' ? COORDINATED : HASTY_ROW)
  const isOpen = (breaker: BreakerId) => result?.opened === breaker
  const mainLive = !isOpen('main')
  const rowLive = (row: 'rowA' | 'rowB') => mainLive && !isOpen(row)
  const lit = (rack: number) => !result?.dark.some((dark) => dark === rack)
  const wire = (live: boolean) => ({ stroke: live ? C.amber : C.faint, strokeWidth: live ? 4 : 3 })
  const openedName = result && (result.opened in NAMES ? NAMES[result.opened as keyof typeof NAMES] : 'rack breaker')

  return (
    <Figure
      caption="Power flows from the top down. The small boxes are breakers, and the lowest line of them guards one rack each. A straight lever is closed and a tilted one is open. The times are invented."
      controls={
        <>
          <ControlLabel>Where is the short circuit?</ControlLabel>
          <Segmented options={PLACES} value={place} onChange={setPlace} />
          <ControlLabel>Breaker settings</ControlLabel>
          <Segmented options={SETTINGS} value={setting} onChange={setSetting} />
          <Divider />
          <Readout label="opens first" value={openedName ?? 'nothing'} color={C.rose} />
          <Readout label="after" value={result ? `${result.seconds} s` : 'no fault'} />
          <Readout label="racks without power" value={`${result?.dark.length ?? 0} of ${RACKS.length}`} color={C.violet} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 270"
        role="img"
        aria-label={result ? `The ${openedName} opens and ${result.dark.length} racks go dark` : 'All breakers closed, all racks powered'}
      >
        <line x1={180} x2={180} y1={4} y2={36} {...wire(true)} />
        <line x1={180} x2={180} y1={36} y2={72} {...wire(mainLive)} />
        <line x1={86} x2={274} y1={72} y2={72} {...wire(mainLive)} />
        {(['rowA', 'rowB'] as const).map((row, i) => {
          const x = i ? 274 : 86
          return (
            <g key={row}>
              <line x1={x} x2={x} y1={72} y2={100} {...wire(mainLive)} />
              <line x1={x} x2={x} y1={100} y2={134} {...wire(rowLive(row))} />
              <line x1={x - 50} x2={x + 50} y1={134} y2={134} {...wire(rowLive(row))} />
              <Breaker x={x} y={102} open={isOpen(row)} />
            </g>
          )
        })}
        {RACKS.map((rack) => {
          const x = RACK_X[rack]
          return (
            <g key={rack}>
              <line x1={x} x2={x} y1={134} y2={160} {...wire(rowLive(rack < 3 ? 'rowA' : 'rowB'))} />
              <line x1={x} x2={x} y1={160} y2={204} {...wire(lit(rack))} />
              <Breaker x={x} y={160} open={isOpen(`rack${rack}`)} />
              <Rack x={x - 17} y={204} width={34} height={58} units={5} on={lit(rack)} />
            </g>
          )
        })}
        <Breaker x={180} y={38} open={isOpen('main')} />
        {place !== 'none' && (
          <path
            d="M3 -13L-7 2H-1L-4 13L7 -3H1Z"
            transform={`translate(${FAULT_AT[place].join(' ')}) scale(1.25)`}
            fill={C.rose}
            stroke="var(--surface)"
            strokeWidth={1.5}
          />
        )}
        <text className="viz-text" x={196} y={42}>
          main breaker
        </text>
        <text className="viz-text" x={102} y={106}>
          row breaker
        </text>
        <text className="viz-text" x={258} y={106} textAnchor="end">
          row breaker
        </text>
      </svg>
    </Figure>
  )
}
