import { useState } from 'react'
import { CLASSES, classOf, PUE_LIMITS, WUE_LIMITS } from '../../lib/building'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TOP = 44
const ROW = 27

function Ladder({ x, title, limits, value }: { x: number; title: string; limits: number[]; value: number }) {
  const current = classOf(value, limits)
  return (
    <g>
      <text className="viz-text" x={x} y={34}>
        {title}
      </text>
      {CLASSES.map((letter, i) => {
        const y = TOP + i * ROW
        const width = 58 + i * 7
        const chosen = letter === current
        const color = `color-mix(in srgb, ${C.aqua} ${100 - i * 16.6}%, ${C.rose})`
        return (
          <g key={letter} opacity={chosen ? 1 : 0.38}>
            <path d={`M${x} ${y}h${width}l10 11l-10 11h${-width}Z`} fill={color} />
            <text className="viz-word" x={x + 7} y={y + 16} fill="var(--surface)" style={{ stroke: 'none' }}>
              {letter}
            </text>
            <text x={x + 24} y={y + 15} fontSize={11.5} fill="var(--surface)">
              {i < limits.length ? `to ${limits[i]}` : `over ${limits[i - 1]}`}
            </text>
            {chosen && <path d={`M${x + width + 16} ${y + 11}l10 -8v16Z`} fill={C.ink} />}
          </g>
        )
      })}
    </g>
  )
}

export function LabelViz() {
  const [pue, setPue] = useState(1.36)
  const [wue, setWue] = useState(0.58)
  return (
    <Figure
      caption="The two ladders of the planned EU label. The class limits come from the annex the Commission adopted on September 21, 2026. The drawing is ours and is not the official design."
      controls={
        <>
          <Slider label="PUE" value={pue} onChange={setPue} min={1.05} max={2} step={0.01} digits={2} color={C.amber} />
          <Slider label="water (L per kWh)" value={wue} onChange={setWue} min={0} max={1.8} step={0.02} digits={2} color={C.blue} />
          <Divider />
          <Readout label="energy class" value={`class ${classOf(pue, PUE_LIMITS)}`} color={C.amber} />
          <Readout label="water class" value={`class ${classOf(wue, WUE_LIMITS)}`} color={C.blue} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 244"
        role="img"
        aria-label={`Energy class ${classOf(pue, PUE_LIMITS)} and water class ${classOf(wue, WUE_LIMITS)}`}
      >
        <rect x={6} y={6} width={348} height={232} rx={10} fill="var(--surface)" stroke={C.muted} strokeWidth={2} />
        <Ladder x={24} title="energy (PUE)" limits={PUE_LIMITS} value={pue} />
        <Ladder x={196} title="water (WUE)" limits={WUE_LIMITS} value={wue} />
      </svg>
    </Figure>
  )
}
