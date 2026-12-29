import { useState, type ReactNode } from 'react'
import { GEMINI_PROMPT } from '../../lib/facility'
import { ControlLabel, Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Thing = 'lamp' | 'phone' | 'kettle'

const COLUMNS = 21
const PITCH = 10.5

const THINGS: Record<Thing, { label: string; job: string; wh: number; drawing: ReactNode }> = {
  lamp: {
    label: 'Lamp',
    job: '10 W for 1 hour',
    wh: 10,
    drawing: (
      <>
        <circle cx={55} cy={96} r={42} fill={C.amber} opacity={0.2} />
        <path d="M39 118Q26 104 30 88A26 26 0 0 1 80 88Q84 104 71 118Z" fill={C.amber} opacity={0.65} stroke={C.ink} strokeWidth={2.5} />
        <path d="M42 126H68M44 134H66M49 142H61" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      </>
    ),
  },
  phone: {
    label: 'Phone',
    job: 'one full charge',
    wh: 15,
    drawing: (
      <>
        <rect x={30} y={58} width={50} height={90} rx={9} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2.5} />
        <rect x={36} y={68} width={38} height={68} rx={3} fill={C.aqua} opacity={0.55} />
        <path d="M58 82L46 104H55L51 122L64 98H55Z" fill={C.ink} />
        <path d="M55 148V166H92" fill="none" stroke={C.ink} strokeWidth={2.5} />
      </>
    ),
  },
  kettle: {
    label: 'Kettle',
    job: 'boil 1 liter',
    wh: 100,
    drawing: (
      <>
        <path d="M28 82H76L86 146H20Z" fill={C.blue} opacity={0.4} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M27 92L12 84M38 82Q52 64 66 82M77 90Q104 92 88 130" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
        <path d="M38 58Q32 48 38 40M52 56Q46 46 52 38M66 58Q60 48 66 40" fill="none" stroke={C.rose} strokeWidth={2.5} />
      </>
    ),
  },
}

export function AnswerScaleViz() {
  const [thing, setThing] = useState<Thing>('lamp')
  const { job, wh, drawing } = THINGS[thing]
  const answers = Math.round(wh / GEMINI_PROMPT.wh)

  return (
    <Figure
      caption="Every violet dot is one text answer of 0.24 Wh, the figure Google published for 2025."
      controls={
        <>
          <ControlLabel>Compare with</ControlLabel>
          <Segmented
            options={(Object.keys(THINGS) as Thing[]).map((value) => ({ value, label: THINGS[value].label }))}
            value={thing}
            onChange={setThing}
          />
          <Divider />
          <Readout label="energy" value={`${wh} Wh`} color={C.amber} />
          <Readout label="text answers" value={answers} color={C.violet} />
        </>
      }
    >
      <svg viewBox="0 0 360 236" role="img" aria-label={`${job} uses as much energy as ${answers} text answers`}>
        {drawing}
        <text className="viz-text" x={55} y={192} textAnchor="middle">
          {job}
        </text>
        <text className="viz-text" x={55} y={210} textAnchor="middle" fontWeight={700}>
          {wh} Wh
        </text>
        {Array.from({ length: answers }, (_, i) => (
          <circle key={i} cx={134 + (i % COLUMNS) * PITCH} cy={16 + Math.floor(i / COLUMNS) * PITCH} r={3.8} fill={C.violet} />
        ))}
      </svg>
    </Figure>
  )
}
