import { useState } from 'react'
import { FAULTS, GENERATORS, pullThePlug, TOO_HOT_C, type Fault } from '../../lib/operations'
import { fmtPower } from '../../lib/facility'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const mix = (color: string, share: number) => `color-mix(in srgb, ${color} ${Math.round(share * 100)}%, var(--surface-2))`

export function PlugViz() {
  const [fault, setFault] = useState<Fault>('none')
  const [load, setLoad] = useState(2000)
  const [seconds, setSeconds] = useState(0)
  const s = pullThePlug(load, fault, seconds)
  const cut = seconds > 0
  const verdict = s.dark ? 'dark' : s.tooHot ? 'too hot' : !cut ? 'on the grid' : s.onGenerators ? 'on generators' : 'on batteries'
  const bad = s.dark || s.tooHot
  const warmth = Math.min(1, Math.max(0, (s.room - 24) / (TOO_HOT_C - 24)))
  const wire = (live: boolean) => ({
    stroke: live ? C.amber : C.faint,
    strokeWidth: live ? 4 : 2,
    strokeDasharray: live ? undefined : '4 4',
  })

  return (
    <Figure
      caption="A finished building before the first server arrives. Heaters stand in for the computers. All times and temperatures are invented for the example, but the order of events is real."
      controls={
        <>
          <Slider
            label="seconds since the plug was pulled"
            value={seconds}
            onChange={setSeconds}
            min={0}
            max={300}
            step={5}
            digits={0}
            color={C.rose}
          />
          <Slider label="heaters on (kW)" value={load} onChange={setLoad} min={200} max={2000} step={100} digits={0} color={C.amber} />
          <ControlLabel>Hidden fault</ControlLabel>
          <Segmented
            options={(Object.keys(FAULTS) as Fault[]).map((key) => ({ value: key, label: FAULTS[key] }))}
            value={fault}
            onChange={setFault}
          />
          <Divider />
          <Readout label="the hall is" value={verdict} color={bad ? C.rose : C.aqua} />
          <Readout label="battery left" value={`${Math.round(s.battery * 100)}%`} color={C.amber} />
          <Readout label="room" value={`${s.room.toFixed(0)} °C`} color={C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 360 270" role="img" aria-label={`${seconds} seconds after the plug is pulled the hall is ${verdict}`}>
        <text className="viz-text" x={36} y={14} textAnchor="middle">
          grid
        </text>
        <path
          d="M24 108L33 22h6L48 108M31 42h10M29 62h14L27 84h18L29 62M27 84L48 108M45 84L24 108M20 42h32M16 54h40M20 42v5M52 42v5M16 54v5M56 54v5"
          fill="none"
          stroke={C.muted}
          strokeWidth={2}
        />
        <path d="M56 62H128" {...wire(!cut)} />
        {cut && <path d="M76 50l24 24m0 -24l-24 24" stroke={C.rose} strokeWidth={5} strokeLinecap="round" />}

        <text className="viz-text" x={61} y={144} textAnchor="middle">
          generators
        </text>
        {Array.from({ length: GENERATORS }, (_, i) => {
          const broken = i >= s.running
          const on = s.started && !broken
          return (
            <g key={i}>
              <rect
                x={14 + i * 34}
                y={152}
                width={27}
                height={34}
                rx={3}
                fill={mix(C.amber, on ? 0.9 : 0.15)}
                stroke={broken && cut ? C.rose : C.muted}
                strokeWidth={1.5}
              />
              {on && <circle cx={34 + i * 34} cy={204} r={4} fill={C.amber} />}
              {broken && cut && <path d={`M${20 + i * 34} 162l15 15m0 -15l-15 15`} stroke={C.rose} strokeWidth={3} />}
            </g>
          )
        })}
        <path d="M112 169H122V84H128" fill="none" {...wire(s.onGenerators && !s.dark)} />

        <text className="viz-text" x={150} y={30} textAnchor="middle">
          battery
        </text>
        <rect x={132} y={40} width={36} height={76} rx={4} fill="var(--surface-2)" stroke={C.muted} strokeWidth={2} />
        <rect x={143} y={35} width={14} height={5} fill={C.muted} />
        <rect x={135} y={43 + 70 * (1 - s.battery)} width={30} height={70 * s.battery} rx={2} fill={C.amber} />
        <path d="M170 78H196" {...wire(!s.dark)} />

        <rect
          x={198}
          y={34}
          width={152}
          height={172}
          rx={4}
          fill={s.dark ? 'var(--surface-2)' : mix(C.rose, 0.04 + warmth * 0.5)}
          stroke={C.ink}
          strokeWidth={2}
        />
        <text className="viz-text" x={274} y={26} textAnchor="middle">
          hall with heaters
        </text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={s.dark ? 0.25 : 0.3 + 0.7 * (load / 2000)}>
            <rect x={212 + i * 33} y={54} width={25} height={76} rx={3} fill="var(--surface)" stroke={C.rose} strokeWidth={1.5} />
            {[0, 1, 2, 3].map((row) => (
              <path key={row} d={`M${216 + i * 33} ${68 + row * 16}q4 -6 8 0t8 0`} fill="none" stroke={C.rose} strokeWidth={2.5} />
            ))}
          </g>
        ))}
        <circle
          cx={226}
          cy={172}
          r={17}
          fill={mix(C.blue, !cut || s.pumpsOn ? 0.75 : 0.08)}
          stroke={!cut || s.pumpsOn ? C.blue : C.muted}
          strokeWidth={2}
        />
        <path d="M219 164l16 8l-16 8Z" fill={!cut || s.pumpsOn ? 'var(--surface)' : C.muted} />
        <text className="viz-text" x={250} y={168}>
          cooling pump
        </text>
        <text className="viz-text" x={250} y={184}>
          {!cut || s.pumpsOn ? 'running' : 'stopped'}
        </text>

        <text className="viz-word" x={180} y={240} textAnchor="middle" fill={bad ? C.rose : C.aqua}>
          {s.dark ? 'The hall went dark' : s.tooHot ? 'The power held but the room is too hot' : `The hall is ${verdict}`}
        </text>
        <text className="viz-text" x={180} y={260} textAnchor="middle">
          test load {fmtPower(load)} of 2.0 MW
        </text>
      </svg>
    </Figure>
  )
}
