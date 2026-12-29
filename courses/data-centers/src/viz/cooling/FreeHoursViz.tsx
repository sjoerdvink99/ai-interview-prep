import { useState } from 'react'
import { freeHours, HOURS, type Outdoor } from '../../lib/heat-rejection'
import { CITIES } from '../../lib/weather-2025'
import { ControlLabel, Figure, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const OUTDOORS = ['dry cooler', 'cooling tower'] as const satisfies readonly Outdoor[]
const PLACES: Record<(typeof CITIES)[number], string> = {
  Stockholm: 'Stockholm',
  Dublin: 'Dublin',
  Frankfurt: 'Frankfurt',
  Ashburn: 'Ashburn, Virginia',
  Phoenix: 'Phoenix, Arizona',
  Singapore: 'Singapore',
}
const W = 360
const ROW = 40

export function FreeHoursViz() {
  const [outdoor, setOutdoor] = useState<Outdoor>('dry cooler')
  const [water, setWater] = useState(20)

  return (
    <Figure
      caption={
        <>
          Share of the 8,760 hours of 2025 in which the outside air alone could make the water cold enough. Blue hours are free and rose
          hours need a chiller. Calculated from hourly weather from{' '}
          <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">
            Open-Meteo
          </a>
          , with the gaps of the previous figure.
        </>
      }
      controls={
        <>
          <ControlLabel>Outside equipment</ControlLabel>
          <Segmented options={OUTDOORS} value={outdoor} onChange={setOutdoor} />
          <Slider
            label="water the hall needs (°C)"
            value={water}
            onChange={setWater}
            min={15}
            max={45}
            step={1}
            digits={0}
            color={C.blue}
          />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${CITIES.length * ROW}`} role="img" aria-label={`Hours of free cooling for water of ${water} degrees`}>
        {CITIES.map((city, i) => {
          const hours = freeHours(city, outdoor, water)
          const free = (hours / HOURS) * W
          return (
            <g key={city} transform={`translate(0 ${i * ROW})`}>
              <text className="viz-text" x={0} y={14} style={{ fill: C.ink }}>
                {PLACES[city]}
              </text>
              <text className="viz-text" x={W} y={14} textAnchor="end">
                {hours.toLocaleString('en-US')} free hours
              </text>
              <rect x={0} y={20} width={W} height={12} rx={3} fill={C.rose} opacity={0.45} />
              <rect x={0} y={20} width={free} height={12} rx={3} fill={C.blue} />
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
