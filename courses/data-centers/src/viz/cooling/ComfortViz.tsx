import { useState } from 'react'
import { ALLOWABLE_A1, dewPoint, humidityLimits, isInside, RECOMMENDED, type Envelope } from '../../lib/humid-air'
import { linspace } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const W = 360
const H = 268
const PIPE = 14
const x = (celsius: number) => 40 + ((celsius - 10) / 30) * 310
const y = (humidity: number) => 230 - (humidity / 100) * 214

const outline = (envelope: Envelope) => {
  const temperatures = linspace(...envelope.temperature, 40)
  const edge = (side: 0 | 1) => temperatures.map((t) => `${x(t).toFixed(1)} ${y(humidityLimits(t, envelope)[side]).toFixed(1)}`)
  return `M${[...edge(1), ...edge(0).reverse()].join('L')}Z`
}

const verdict = (celsius: number, humidity: number) => {
  if (isInside(celsius, humidity, RECOMMENDED)) return { text: 'recommended', color: C.aqua }
  if (isInside(celsius, humidity, ALLOWABLE_A1)) return { text: 'allowable', color: C.amber }
  const [coldest, hottest] = ALLOWABLE_A1.temperature
  if (celsius < coldest) return { text: 'too cold', color: C.rose }
  if (celsius > hottest) return { text: 'too hot', color: C.rose }
  return { text: humidity > humidityLimits(celsius, ALLOWABLE_A1)[1] ? 'too damp' : 'too dry', color: C.rose }
}

export function ComfortViz() {
  const [celsius, setCelsius] = useState(24)
  const [humidity, setHumidity] = useState(45)
  const dew = dewPoint(celsius, humidity)
  const { text, color } = verdict(celsius, humidity)

  return (
    <Figure
      caption="Air at the front of a server, with the ranges from ASHRAE's 2021 guidelines (fifth edition). Green is recommended, for halls without corrosive gases. Yellow is allowable for class A1, the most protected class."
      controls={
        <>
          <Slider label="air temperature (°C)" value={celsius} onChange={setCelsius} min={10} max={40} step={1} digits={0} color={C.rose} />
          <Slider
            label="relative humidity (%)"
            value={humidity}
            onChange={setHumidity}
            min={2}
            max={100}
            step={1}
            digits={0}
            color={C.blue}
          />
          <Divider />
          <Readout label="verdict" value={text} color={color} />
          <Readout label="dew point" value={`${dew.toFixed(0)} °C`} color={C.blue} />
          <Readout label={`a cold pipe at ${PIPE} °C`} value={dew > PIPE ? 'gets wet' : 'stays dry'} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Air of ${celsius} degrees and ${humidity} percent humidity is ${text}`}>
        <path d={outline(ALLOWABLE_A1)} fill={C.amber} fillOpacity={0.25} stroke={C.amber} strokeWidth={1.5} />
        <path d={outline(RECOMMENDED)} fill="var(--surface)" />
        <path d={outline(RECOMMENDED)} fill={C.aqua} fillOpacity={0.35} stroke={C.aqua} strokeWidth={1.5} />
        <path d={`M${x(10)} ${y(100)}V${y(0)}H${x(40)}`} fill="none" stroke={C.muted} />
        {[10, 20, 30, 40].map((t) => (
          <text key={t} className="viz-text" x={x(t)} y={246} textAnchor={t === 40 ? 'end' : 'middle'}>
            {t} °C
          </text>
        ))}
        {[0, 50, 100].map((h) => (
          <text key={h} className="viz-text" x={35} y={y(h) + (h === 100 ? 8 : 4)} textAnchor="end">
            {h}%
          </text>
        ))}
        <text className="viz-text" x={195} y={263} textAnchor="middle">
          air temperature
        </text>
        <text className="viz-text" x={x(10) + 6} y={13}>
          humidity
        </text>
        <text className="viz-text" x={x(22.5)} y={y(20)} textAnchor="middle" style={{ fill: C.ink }}>
          recommended
        </text>
        <text className="viz-text" x={x(33)} y={y(20)} style={{ fill: C.ink }}>
          allowable
        </text>
        <circle cx={x(celsius)} cy={y(humidity)} r={8} fill={color} stroke={C.ink} strokeWidth={2.5} />
      </svg>
    </Figure>
  )
}
