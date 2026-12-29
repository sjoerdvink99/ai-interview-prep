import { useState } from 'react'
import { CHIP_LIMIT, chipTemperature, GB300, hottestOutdoor, liquidHeat, returnTemperature } from '../../lib/liquid-loop'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { heatColor, Pointer } from './shared'

const shade = (celsius: number) => heatColor((celsius - 20) / 45)

export function TwoLoopsViz() {
  const [supply, setSupply] = useState(25)
  const [flow, setFlow] = useState(60)
  const returned = returnTemperature(supply, flow, liquidHeat(GB300))
  const chip = chipTemperature(returned)
  const safe = chip <= CHIP_LIMIT
  const [cold, hot] = [shade(supply), shade(returned)]
  const pipe = 4 + (flow / 200) * 6

  return (
    <Figure
      caption="One GB300 NVL72 rack that gives 121.5 kW to its coolant. The left loop touches the chips. The right loop belongs to the building. The two liquids never mix. The chip is drawn 25 °C hotter than the returning coolant, which is an invented gap. The last line is the outside temperature."
      controls={
        <>
          <Slider label="coolant going in (°C)" value={supply} onChange={setSupply} min={25} max={45} step={1} digits={0} color={C.blue} />
          <Slider label="flow (liters per minute)" value={flow} onChange={setFlow} min={40} max={200} step={1} digits={0} color={C.aqua} />
          <Divider />
          <Readout label="coolant coming back" value={`${returned.toFixed(0)} °C`} color={C.rose} />
          <Readout label="chip" value={`${chip.toFixed(0)} °C`} color={safe ? C.aqua : C.rose} />
          <Readout label="verdict" value={safe ? 'runs at full speed' : 'slows down'} />
          <Readout label="no chiller below" value={`${hottestOutdoor(supply)} °C`} />
        </>
      }
    >
      <svg viewBox="0 0 360 236" role="img" aria-label={`Coolant enters at ${supply} and returns at ${returned.toFixed(0)} degrees`}>
        <line x1={256} x2={256} y1={8} y2={228} stroke={C.muted} strokeWidth={3} strokeDasharray="8 5" />
        <text className="viz-text" x={250} y={16} textAnchor="end">
          inside
        </text>
        <text className="viz-text" x={262} y={16}>
          outside
        </text>
        <path d="M74 74H164" stroke={hot} strokeWidth={pipe} />
        <path d="M74 176H164" stroke={cold} strokeWidth={pipe} />
        <path d="M206 74H290" stroke={shade(returned - 4)} strokeWidth={pipe} />
        <path d="M206 176H290" stroke={shade(supply - 4)} strokeWidth={pipe} />

        <rect x={8} y={44} width={68} height={160} rx={5} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        {range(6).map((i) => (
          <g key={i}>
            <rect x={14} y={52 + i * 25} width={56} height={19} rx={3} fill={C.violet} opacity={0.35} />
            {[24, 46].map((x) => (
              <rect key={x} x={x} y={56 + i * 25} width={14} height={11} rx={2} fill={safe ? C.violet : C.rose} />
            ))}
          </g>
        ))}

        <rect x={162} y={56} width={46} height={138} rx={6} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        <path d="M172 66l10 12l-10 12l10 12l-10 12l10 12l-10 12l10 12l-10 12l10 12l-10 12" fill="none" stroke={hot} strokeWidth={3} />
        <path
          d="M190 66l10 12l-10 12l10 12l-10 12l10 12l-10 12l10 12l-10 12l10 12l-10 12"
          fill="none"
          stroke={shade(returned - 4)}
          strokeWidth={3}
        />

        <rect x={288} y={60} width={62} height={130} rx={4} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        {range(7).map((i) => (
          <line key={i} x1={294} x2={344} y1={70 + i * 18} y2={70 + i * 18} stroke={C.muted} strokeWidth={2} />
        ))}
        <Pointer
          color={C.rose}
          points={[
            [319, 56],
            [319, 28],
          ]}
        />
        <Pointer
          color={C.ink}
          width={1.5}
          points={[
            [106, 92],
            [134, 92],
          ]}
        />
        <Pointer
          color={C.ink}
          width={1.5}
          points={[
            [134, 158],
            [106, 158],
          ]}
        />
        <text className="viz-text" x={119} y={62} textAnchor="middle" style={{ fill: C.ink }}>
          {returned.toFixed(0)} °C
        </text>
        <text className="viz-text" x={119} y={198} textAnchor="middle" style={{ fill: C.ink }}>
          {supply} °C
        </text>
        <text className="viz-text" x={119} y={130} textAnchor="middle">
          loop 1
        </text>
        <text className="viz-text" x={231} y={130} textAnchor="middle">
          loop 2
        </text>
        <text className="viz-text" x={42} y={222} textAnchor="middle">
          rack
        </text>
        <text className="viz-text" x={185} y={212} textAnchor="middle">
          CDU
        </text>
        <text className="viz-text" x={319} y={208} textAnchor="middle">
          dry cooler
        </text>
      </svg>
    </Figure>
  )
}
