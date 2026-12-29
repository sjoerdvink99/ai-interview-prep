import { useState } from 'react'
import { copiesAlive, hasMajority } from '../../lib/redundancy'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Chips, Cross, Label, Rack } from './parts'

const PLACES = [
  { value: 'one', label: '3 in one' },
  { value: 'two', label: '2 and 1' },
  { value: 'three', label: '1 each' },
] as const
const COPIES = { one: [3, 0, 0], two: [2, 1, 0], three: [1, 1, 1] }
const BUILDINGS = ['building 1', 'building 2', 'building 3'] as const

export function ZonesViz() {
  const [place, setPlace] = useState<keyof typeof COPIES>('two')
  const [down, setDown] = useState([false, false, false])
  const copies = COPIES[place]
  const works = hasMajority(copies, down)

  return (
    <Figure
      caption="Three buildings a few kilometers apart, joined by fiber. A violet disk is one full copy of the data. The service needs two of its three copies to agree before it answers."
      controls={
        <>
          <ControlLabel>Where the three copies live</ControlLabel>
          <Segmented options={[...PLACES]} value={place} onChange={setPlace} />
          <ControlLabel>Lose a building</ControlLabel>
          <Chips
            options={BUILDINGS}
            isOn={(name) => down[BUILDINGS.indexOf(name)]}
            onToggle={(name) => setDown(down.map((state, i) => (i === BUILDINGS.indexOf(name) ? !state : state)))}
          />
          <Divider />
          <Readout label="copies left" value={`${copiesAlive(copies, down)} of 3`} color={C.violet} />
          <Readout label="the service" value={works ? 'works' : 'is down'} color={works ? C.aqua : C.rose} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 214"
        role="img"
        aria-label={`${copiesAlive(copies, down)} of 3 copies left. The service ${works ? 'works' : 'is down'}`}
      >
        <path d="M60 158V186H300V158M180 158V186" fill="none" stroke={C.blue} strokeWidth={2.5} />
        {copies.map((count, i) => {
          const x = 8 + i * 120
          return (
            <g key={i}>
              <g opacity={down[i] ? 0.3 : 1}>
                <path d={`M${x} 158V44L${x + 52} 26L${x + 104} 44V158Z`} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
                {[0, 1, 2].map((rack) => (
                  <Rack key={rack} x={x + 15 + rack * 26} y={104} width={22} height={48} on={!down[i]} />
                ))}
                {Array.from({ length: count }, (_, copy) => {
                  const cx = x + 52 + (copy - (count - 1) / 2) * 30
                  return (
                    <g key={copy} fill={C.violet}>
                      <rect x={cx - 11} y={64} width={22} height={20} />
                      <ellipse cx={cx} cy={84} rx={11} ry={4} />
                      <ellipse cx={cx} cy={64} rx={11} ry={4} stroke="var(--surface)" />
                    </g>
                  )
                })}
              </g>
              {down[i] && <Cross x={x + 52} y={96} size={18} />}
              <Label x={x + 52} y={16}>
                {BUILDINGS[i]}
              </Label>
            </g>
          )
        })}
        <Label x={180} y={206} color={works ? C.aqua : C.rose}>
          the service {works ? 'works' : 'is down'}
        </Label>
      </svg>
    </Figure>
  )
}
