import { dewPoint, gramsPerKg, humidityAt } from '../../lib/humid-air'
import { range } from '@core/lib/math'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { heatColor } from './shared'

const WATER = Math.round(gramsPerKg(27, 50))
const DEW = dewPoint(27, 50)
const TEMPERATURES = [27, 20, DEW, 10]
const STEPS = [
  {
    title: 'Warm air at 27 °C',
    text: 'This air could hold 23 grams of water and holds 11. It is about half full, so the relative humidity is 50%.',
  },
  {
    title: 'Cooled to 20 °C',
    text: 'The water has not changed. The room for it has shrunk to 15 grams, so the same air is now about 75% full.',
  },
  {
    title: 'Cooled to about 16 °C',
    text: 'Now 11 grams is all it can hold. The air is 100% full. This temperature is the dew point.',
  },
  {
    title: 'Cooled to 10 °C',
    text: 'Only 8 grams still fit. The other 3 grams turn into drops on the nearest cold surface. This is how a cold bottle gets wet.',
  },
]
const W = 360
const COLUMNS = 6

export function AirBoxViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="One kilogram of air, about as much as fits in a large fridge. Each circle is room for one gram of water. Blue circles are filled."
    >
      {(step) => {
        const temperature = TEMPERATURES[step]
        const room = Math.round(gramsPerKg(temperature, 100))
        const held = Math.min(WATER, room)
        const rows = Math.ceil(room / COLUMNS)
        const height = rows * 30 + 16
        const top = 160 - height
        const spilled = WATER - held
        return (
          <svg viewBox={`0 0 ${W} 206`} role="img" aria-label={STEPS[step].text}>
            <rect
              x={84}
              y={top}
              width={192}
              height={height}
              rx={10}
              fill={heatColor((temperature - 8) / 20)}
              fillOpacity={0.12}
              stroke={heatColor((temperature - 8) / 20)}
              strokeWidth={3}
            />
            {range(room).map((i) => (
              <circle
                key={i}
                cx={105 + (i % COLUMNS) * 30}
                cy={146 - Math.floor(i / COLUMNS) * 30}
                r={10}
                fill={i < held ? C.blue : 'none'}
                stroke={i < held ? C.blue : C.muted}
                strokeWidth={1.5}
                strokeDasharray={i < held ? undefined : '3 3'}
              />
            ))}
            {range(spilled).map((i) => (
              <path key={i} d={`M${150 + i * 30} 168q9 13 0 19q-9 -6 0 -19Z`} fill={C.blue} />
            ))}
            <text className="viz-text" x={40} y={106}>
              {Math.round(temperature)} °C
            </text>
            <text className="viz-text" x={286} y={98}>
              {held} of {room} g
            </text>
            <text className="viz-text" x={286} y={114}>
              {Math.round(Math.min(100, humidityAt(temperature, DEW)))}% full
            </text>
            {spilled > 0 && (
              <text className="viz-text" x={180} y={203} textAnchor="middle">
                {spilled} g becomes water
              </text>
            )}
          </svg>
        )
      }}
    </Stepper>
  )
}
