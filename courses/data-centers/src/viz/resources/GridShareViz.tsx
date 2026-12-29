import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const PLACES = {
  world: { label: 'World', year: 2024, share: 1.5, twh: 415 },
  us: { label: 'US', year: 2023, share: 4.4, twh: 176 },
  ireland: { label: 'Ireland', year: 2025, share: 23, twh: 7.7 },
}

type Place = keyof typeof PLACES

const SIZE = 20

export function GridShareViz() {
  const [place, setPlace] = useState<Place>('world')
  const { label, year, share, twh } = PLACES[place]
  return (
    <Figure
      caption="All electricity used in a year, drawn as 100 squares. Violet is the part that data centers use."
      controls={
        <>
          <ControlLabel>Where</ControlLabel>
          <Segmented
            options={(Object.keys(PLACES) as Place[]).map((value) => ({ value, label: PLACES[value].label }))}
            value={place}
            onChange={setPlace}
          />
          <Divider />
          <Readout label="year" value={year} />
          <Readout label="data centers used" value={`${twh} TWh`} color={C.violet} />
          <Readout label="share" value={`${share}%`} color={C.violet} />
        </>
      }
    >
      <svg viewBox="0 0 360 122" role="img" aria-label={`Data centers use ${share} percent of electricity in ${label}`}>
        {Array.from({ length: 100 }, (_, i) => {
          const [left, top] = [Math.floor(i / 5) * 17.6 + 5, (i % 5) * 23 + 5]
          return (
            <g key={i}>
              <rect x={left} y={top} width={15} height={SIZE} rx={2} fill={C.faint} opacity={0.7} />
              <rect x={left} y={top} width={15} height={SIZE * Math.max(0, Math.min(1, share - i))} rx={2} fill={C.violet} />
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
