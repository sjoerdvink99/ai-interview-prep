import type { ReactNode } from 'react'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const STEPS = [
  {
    title: 'At the data center',
    text: 'Some cooling systems evaporate water to get rid of heat. US data centers consumed about 66 billion liters this way in 2023.',
  },
  {
    title: 'At the power plant',
    text: 'Many plants boil water into steam and evaporate more to cool it, and reservoirs lose water to the air. Electricity for US data centers took nearly 800 billion liters in 2023.',
  },
  {
    title: 'At the chip factory',
    text: 'Factories rinse chips with extremely pure water. This part is real, but water figures for data centers rarely count it, so it has no size here.',
  },
]

const drop = (cx: number, bottom: number, r: number) =>
  `M${cx} ${bottom - r * 2.7}C${cx + r * 0.35} ${bottom - r * 2.1} ${cx + r} ${bottom - r * 1.6} ${cx + r} ${bottom - r}A${r} ${r} 0 0 1 ${cx - r} ${bottom - r}C${cx - r} ${bottom - r * 1.6} ${cx - r * 0.35} ${bottom - r * 2.1} ${cx} ${bottom - r * 2.7}Z`

const PLANT_RADIUS = 46

const PLACES: { name: string; cx: number; radius: number; amount: string; building: ReactNode }[] = [
  {
    name: 'data center',
    cx: 60,
    radius: PLANT_RADIUS * Math.sqrt(66 / 800),
    amount: '66 billion L',
    building: (
      <>
        <rect x={20} y={176} width={80} height={44} rx={2} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={28 + i * 17} y={185} width={11} height={27} rx={1.5} fill={C.violet} opacity={0.6} />
        ))}
      </>
    ),
  },
  {
    name: 'power plant',
    cx: 180,
    radius: PLANT_RADIUS,
    amount: '800 billion L',
    building: (
      <path
        d="M150 176Q164 196 146 220H214Q196 196 210 176Z"
        fill="var(--surface-2)"
        stroke={C.ink}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    ),
  },
  {
    name: 'chip factory',
    cx: 300,
    radius: 13,
    amount: 'not counted',
    building: (
      <path
        d="M260 220V190L280 178V190L300 178V190L320 178V190H340V220Z"
        fill="var(--surface-2)"
        stroke={C.ink}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    ),
  },
]

export function WaterPlacesViz() {
  return (
    <Stepper steps={STEPS} caption="The first two drops are drawn to scale by area. Figures are for the United States in 2023.">
      {(step) => (
        <svg viewBox="0 0 360 246" role="img" aria-label={STEPS[step].text}>
          {PLACES.map((p, i) => (
            <g key={p.name} opacity={i === step ? 1 : 0.5}>
              <path
                d={drop(p.cx, 168, p.radius)}
                fill={i === 2 ? 'none' : C.blue}
                stroke={C.blue}
                strokeWidth={2}
                strokeDasharray={i === 2 ? '4 3' : undefined}
              />
              {p.building}
              <text className="viz-text" x={p.cx} y={168 - p.radius * 2.7 - 9} textAnchor="middle" fontWeight={700}>
                {p.amount}
              </text>
              <text className="viz-text" x={p.cx} y={239} textAnchor="middle">
                {p.name}
              </text>
            </g>
          ))}
          <line x1={6} x2={354} y1={220} y2={220} stroke={C.muted} />
        </svg>
      )}
    </Stepper>
  )
}
