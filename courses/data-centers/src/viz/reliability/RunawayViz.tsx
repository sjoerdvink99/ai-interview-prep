import { useState } from 'react'
import { CELLS, cellState, cellsLost, type Response } from '../../lib/fire'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Flame, Label } from './parts'

const RESPONSES = ['nothing', 'gas', 'water'] as const
const START = 3
const FILLS = { cool: C.aqua, burning: C.rose, burnt: C.muted }

export function RunawayViz() {
  const [response, setResponse] = useState<Response>('gas')
  const [minute, setMinute] = useState(5)
  const acting = response !== 'nothing' && minute >= START
  const states = Array.from({ length: CELLS }, (_, cell) => cellState(cell, minute, response))

  return (
    <Figure
      caption="Six lithium-ion cells in a battery pack. The first one fails at minute 0 and heats its neighbor. Gas or water arrives at minute 3. The times are invented to show the pattern."
      controls={
        <>
          <ControlLabel>What we do at minute 3</ControlLabel>
          <Segmented options={RESPONSES} value={response} onChange={setResponse} />
          <Slider label="minutes since the start" value={minute} onChange={setMinute} min={0} max={12} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="cells lost" value={`${cellsLost(minute, response)} of ${CELLS}`} color={C.rose} />
          <Readout label="flames" value={states.includes('burning') && !acting ? 'yes' : 'no'} color={C.amber} />
        </>
      }
    >
      <svg viewBox="0 0 360 200" role="img" aria-label={`${cellsLost(minute, response)} of ${CELLS} cells lost after ${minute} minutes`}>
        {acting && response === 'gas' && <rect x={4} y={4} width={352} height={172} rx={10} fill={C.aqua} opacity={0.16} />}
        {acting &&
          response === 'water' &&
          Array.from({ length: 16 }, (_, i) => (
            <line
              key={i}
              x1={24 + i * 21}
              x2={18 + i * 21}
              y1={32 + (i % 3) * 12}
              y2={48 + (i % 3) * 12}
              stroke={C.blue}
              strokeWidth={3}
              strokeLinecap="round"
            />
          ))}
        <Label x={12} y={20} anchor="start">
          {acting ? `${response} in the room` : 'normal air'}
        </Label>
        <rect x={14} y={82} width={332} height={86} rx={8} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        {states.map((state, cell) => {
          const x = 24 + cell * 53
          return (
            <g key={cell}>
              {state === 'burning' && <circle cx={x + 22} cy={126} r={34} fill={C.rose} opacity={0.2} />}
              <rect x={x} y={96} width={44} height={62} rx={5} fill={FILLS[state]} opacity={state === 'cool' ? 0.4 : 0.8} />
              <rect x={x + 15} y={90} width={14} height={6} fill={C.muted} />
              {state === 'burning' && !acting && <Flame x={x + 22} y={96} size={34} />}
            </g>
          )
        })}
        <Label x={180} y={194}>
          green is healthy, rose is burning hot, gray is lost
        </Label>
      </svg>
    </Figure>
  )
}
