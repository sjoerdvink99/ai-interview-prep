import { useState } from 'react'
import { LINKS, oneWaySeconds, shortestLink } from '../../lib/fiber'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Place = 'rack' | 'hall' | 'campus' | 'city' | 'ocean'

const PLACES: Record<Place, { meters: number; label: string }> = {
  rack: { meters: 2, label: '2 m' },
  hall: { meters: 80, label: '80 m' },
  campus: { meters: 1_500, label: '1.5 km' },
  city: { meters: 30_000, label: '30 km' },
  ocean: { meters: 6_644_000, label: '6,644 km' },
}
const OPTIONS: { value: Place; label: string }[] = [
  { value: 'rack', label: 'Rack' },
  { value: 'hall', label: 'Hall' },
  { value: 'campus', label: 'Campus' },
  { value: 'city', label: 'City' },
  { value: 'ocean', label: 'Ocean' },
]
const TICKS: [number, string][] = [
  [1, '1 m'],
  [100, '100 m'],
  [10_000, '10 km'],
  [1_000_000, '1,000 km'],
]
const LEFT = 14
const DECADE = 46
const x = (meters: number) => LEFT + Math.min(7.2, Math.log10(meters)) * DECADE
const ROW = 38

const fmtTime = (seconds: number) => {
  if (seconds >= 1e-3) return `${(seconds * 1e3).toFixed(0)} ms`
  if (seconds >= 1e-6) return `${(seconds * 1e6).toFixed(seconds < 1e-5 ? 1 : 0)} µs`
  return `${(seconds * 1e9).toFixed(0)} ns`
}

export function ReachViz() {
  const [place, setPlace] = useState<Place>('rack')
  const { meters, label } = PLACES[place]
  const chosen = shortestLink(meters)

  return (
    <Figure
      caption="How far each kind of link reaches at 400 to 800 Gb/s. Each line on the scale is a hundred times farther than the one before. The green bar is the shortest link that still gets there."
      controls={
        <>
          <ControlLabel>How far must the data go?</ControlLabel>
          <Segmented options={OPTIONS} value={place} onChange={setPlace} />
          <Divider />
          <Readout label="distance" value={label} />
          <Readout label="light needs" value={fmtTime(oneWaySeconds(meters))} color={C.amber} />
        </>
      }
    >
      <svg viewBox="0 0 360 236" role="img" aria-label={`For ${label} you need ${LINKS[chosen].name}`}>
        {TICKS.map(([distance, text]) => (
          <g key={text}>
            <line x1={x(distance)} x2={x(distance)} y1={8} y2={206} stroke={C.faint} strokeWidth={1} />
            <text className="viz-text" x={x(distance)} y={224} textAnchor={distance === 1 ? 'start' : 'middle'}>
              {text}
            </text>
          </g>
        ))}
        <line x1={x(meters)} x2={x(meters)} y1={8} y2={206} stroke={C.amber} strokeWidth={3} strokeDasharray="6 4" />
        {LINKS.map((link, i) => (
          <g key={link.name} opacity={i < chosen ? 0.45 : 1}>
            <text
              className="viz-text"
              stroke="var(--surface)"
              strokeWidth={4}
              style={{ paintOrder: 'stroke' }}
              x={LEFT + 2}
              y={20 + i * ROW}
            >
              {link.name}
            </text>
            <rect
              x={LEFT}
              y={26 + i * ROW}
              width={x(link.reach) - LEFT}
              height={12}
              rx={3}
              fill={i === chosen ? C.aqua : C.muted}
              opacity={i === chosen ? 1 : 0.5}
            />
          </g>
        ))}
      </svg>
    </Figure>
  )
}
