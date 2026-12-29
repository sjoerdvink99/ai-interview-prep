import { useState } from 'react'
import { LAYERS, reachedAt, timeLeft, TOTAL_MINUTES, type Layer } from '../../lib/security'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Label, Person } from './parts'

const NAMES = LAYERS.map((layer) => layer.name)
const SPAN = 18
const x = (minute: number) => 14 + (minute / SPAN) * 332
const GROUND = 96

export function DelayViz() {
  const [alarm, setAlarm] = useState<Layer>('fence')
  const [response, setResponse] = useState(5)
  const seen = reachedAt(alarm)
  const arrives = seen + response
  const inTime = response <= timeLeft(alarm)

  return (
    <Figure
      caption="Time runs from left to right. Each layer costs an intruder some minutes. The guards start when the first alarm goes off. All minutes are invented for the example."
      controls={
        <>
          <ControlLabel>The first alarm is at the</ControlLabel>
          <Segmented options={NAMES} value={alarm} onChange={setAlarm} />
          <Slider
            label="guards need (minutes)"
            value={response}
            onChange={setResponse}
            min={1}
            max={8}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Divider />
          <Readout label="time left after the alarm" value={`${timeLeft(alarm)} min`} color={C.amber} />
          <Readout label="guards are" value={inTime ? 'in time' : 'too late'} color={inTime ? C.aqua : C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 360 206" role="img" aria-label={`Guards arrive at minute ${arrives} and are ${inTime ? 'in time' : 'too late'}`}>
        {LAYERS.map((layer, i) => {
          const from = reachedAt(layer.name)
          return (
            <g key={layer.name}>
              <rect
                x={x(from) + 1}
                y={GROUND - 30}
                width={x(from + layer.minutes) - x(from) - 2}
                height={30}
                rx={3}
                fill={C.amber}
                opacity={0.25 + i * 0.18}
              />
              <Label x={x(from + layer.minutes / 2)} y={i % 2 ? 40 : 56}>
                {layer.name}
              </Label>
              {i % 2 === 1 && <line x1={x(from + layer.minutes / 2)} x2={x(from + layer.minutes / 2)} y1={44} y2={64} stroke={C.faint} />}
            </g>
          )
        })}
        <line x1={x(0)} x2={x(SPAN)} y1={GROUND} y2={GROUND} stroke={C.muted} strokeWidth={2} />
        <line x1={x(TOTAL_MINUTES)} x2={x(TOTAL_MINUTES)} y1={62} y2={GROUND + 6} stroke={C.rose} strokeWidth={3} />
        <Label x={x(TOTAL_MINUTES) + 6} y={86} anchor="start" color={C.rose}>
          reaches the disks
        </Label>
        <rect x={x(seen)} y={GROUND + 34} width={x(arrives) - x(seen)} height={12} rx={6} fill={C.blue} opacity={0.35} />
        <circle cx={x(seen)} cy={GROUND + 40} r={7} fill={C.amber} />
        <Person x={x(arrives)} y={GROUND + 54} color={C.blue} />
        <Label x={x(seen) - 6} y={GROUND + 24} anchor="start">
          alarm
        </Label>
        <Label x={x(arrives)} y={GROUND + 70} color={inTime ? C.aqua : C.rose}>
          guards
        </Label>
        {[0, 5, 10, 15].map((minute) => (
          <Label key={minute} x={x(minute)} y={GROUND + 102} anchor={minute === 0 ? 'start' : 'middle'}>
            {minute === 0 ? '0 min' : minute}
          </Label>
        ))}
      </svg>
    </Figure>
  )
}
