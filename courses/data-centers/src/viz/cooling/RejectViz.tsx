import { useState } from 'react'
import { coldestWater } from '../../lib/heat-rejection'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Pointer } from './shared'

export function RejectViz() {
  const [celsius, setCelsius] = useState(35)
  const [humidity, setHumidity] = useState(30)
  const dry = coldestWater('dry cooler', celsius, humidity)
  const tower = coldestWater('cooling tower', celsius, humidity)

  return (
    <Figure
      caption="Two ways to give heat to the outside air. The gaps are typical examples. The dry cooler gets within 8 °C of the air. The tower gets within 4 °C of the temperature that evaporation can reach."
      controls={
        <>
          <Slider label="outside air (°C)" value={celsius} onChange={setCelsius} min={5} max={40} step={1} digits={0} color={C.rose} />
          <Slider
            label="humidity outside (%)"
            value={humidity}
            onChange={setHumidity}
            min={10}
            max={100}
            step={5}
            digits={0}
            color={C.blue}
          />
          <Divider />
          <Readout label="coldest water, dry cooler" value={`${dry.toFixed(0)} °C`} color={C.orange} />
          <Readout label="coldest water, tower" value={`${tower.toFixed(0)} °C`} color={C.blue} />
          <Readout label="head start of the tower" value={`${(dry - tower).toFixed(0)} °C`} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 232"
        role="img"
        aria-label={`Dry cooler reaches ${dry.toFixed(0)} degrees and cooling tower ${tower.toFixed(0)} degrees`}
      >
        <line x1={4} x2={356} y1={176} y2={176} stroke={C.muted} />
        <path d="M34 176V146M146 176V146" stroke={C.ink} strokeWidth={4} />
        <rect x={24} y={82} width={132} height={64} rx={4} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        {range(16).map((i) => (
          <line key={i} x1={33 + i * 7.6} x2={33 + i * 7.6} y1={88} y2={140} stroke={C.muted} />
        ))}
        <path d="M8 98H150V114H30V130H172" fill="none" stroke={C.orange} strokeWidth={5} />
        {[58, 122].map((x) => (
          <g key={x}>
            <path d={`M${x - 24} 82L${x - 20} 70H${x + 20}L${x + 24} 82Z`} fill="var(--surface)" stroke={C.ink} strokeWidth={2} />
            <Pointer
              color={C.rose}
              points={[
                [x, 66],
                [x, 34],
              ]}
            />
          </g>
        ))}

        <path d="M216 176L232 96L226 62H322L316 96L332 176Z" fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        <path d="M196 84H310" stroke={C.orange} strokeWidth={5} />
        {range(5).flatMap((column) =>
          range(4).map((row) => (
            <path
              key={`${column}-${row}`}
              d={`M${242 + column * 16} ${96 + row * 16 + (column % 2) * 7}q5 7 0 10q-5 -3 0 -10Z`}
              fill={C.blue}
            />
          )),
        )}
        <rect x={219} y={164} width={110} height={11} fill={C.blue} opacity={0.6} />
        <path d="M330 168H354" stroke={C.blue} strokeWidth={5} />
        {[250, 274, 298].map((x) => (
          <path
            key={x}
            d={`M${x} 56q-10 -10 0 -18t0 -18`}
            fill="none"
            stroke={C.muted}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.6}
          />
        ))}
        <text className="viz-text" x={90} y={22} textAnchor="middle">
          warm, dry air
        </text>
        <text className="viz-text" x={274} y={13} textAnchor="middle">
          damp air
        </text>
        <text className="viz-text" x={90} y={196} textAnchor="middle" style={{ fill: C.ink, fontWeight: 600 }}>
          dry cooler
        </text>
        <text className="viz-text" x={274} y={196} textAnchor="middle" style={{ fill: C.ink, fontWeight: 600 }}>
          cooling tower
        </text>
        <text className="viz-text" x={90} y={214} textAnchor="middle">
          water down to {dry.toFixed(0)} °C
        </text>
        <text className="viz-text" x={274} y={214} textAnchor="middle">
          water down to {tower.toFixed(0)} °C
        </text>
      </svg>
    </Figure>
  )
}
