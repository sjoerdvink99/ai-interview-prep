import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Figure } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const STUDIES = [
  {
    name: 'Writing at work',
    value: 40,
    unit: '%',
    text: '453 professionals wrote short work texts. With ChatGPT they needed 40% less time, and graders rated the quality 18% higher.',
    who: 'Noy and Zhang, 2023',
  },
  {
    name: 'Customer support',
    value: 15,
    unit: '%',
    text: '5,172 agents got suggestions during chats. They solved 15% more issues per hour. Beginners gained most.',
    who: 'Brynjolfsson, Li and Raymond, 2025',
  },
  {
    name: 'Consulting, AI is able',
    value: 25,
    unit: '%',
    text: '385 consultants got 18 tasks that suit the AI. Those with AI worked 25% faster and finished 12% more tasks.',
    who: "Dell'Acqua et al., 2026",
  },
  {
    name: 'Consulting, AI is not able',
    value: -19,
    unit: ' points',
    text: 'Another 373 consultants got one task that misled the AI. Without AI, 84.5% were right. With AI it was 19 points lower.',
    who: "Dell'Acqua et al., 2026",
  },
  {
    name: 'Expert programmers',
    value: -19,
    unit: '%',
    text: '16 developers did 246 tasks in projects they knew well. With AI they needed 19% more time. They thought that it had saved them 20%.',
    who: 'Becker et al., 2025',
  },
] as const

const ZERO = 226
const SCALE = 2.7

export function ProductivityViz() {
  const [selected, setSelected] = useState(0)
  const { name, text, who } = STUDIES[selected]
  return (
    <Figure
      caption="Main result of five comparisons, in percent or points. Right is better with AI and left is worse. Each study measured something else, such as time, issues per hour or right answers, so compare directions and not exact lengths."
      controls={<Detail title={name} text={text} facts={[['Source', who]]} />}
    >
      <svg viewBox="0 0 360 270" role="group" aria-label="Five results of studies on productivity">
        <line x1={ZERO} x2={ZERO} y1={6} y2={262} stroke={C.faint} strokeWidth={2} />
        {STUDIES.map(({ name: label, value, unit }, i) => {
          const y = 8 + i * 52
          const width = Math.abs(value) * SCALE
          const color = value > 0 ? C.aqua : C.rose
          return (
            <g
              key={label}
              role="button"
              tabIndex={0}
              aria-pressed={i === selected}
              aria-label={`${label}, ${value}${unit}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelected(i)}
              onKeyDown={(e) => e.key === 'Enter' && setSelected(i)}
            >
              <rect x={0} y={y} width={360} height={48} rx={8} fill={C.ink} opacity={i === selected ? 0.07 : 0} />
              <text className="viz-text" x={8} y={y + 16} fill={C.ink} fontWeight={i === selected ? 650 : 400}>
                {label}
              </text>
              <rect x={value > 0 ? ZERO : ZERO - width} y={y + 23} width={width} height={17} rx={4} fill={color} />
              <text
                className="viz-text"
                x={value > 0 ? ZERO - 6 : ZERO + 6}
                y={y + 36}
                textAnchor={value > 0 ? 'end' : 'start'}
                fill={C.muted}
              >
                {value > 0 ? `+${value}` : value}
                {unit}
              </text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
