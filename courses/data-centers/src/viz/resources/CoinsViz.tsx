import { gpuHour } from '../../lib/resources'
import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'

const { parts } = gpuHour({ capital: 100_000, years: 5, rate: 0, price: 0.08, busy: 1 })
const full = gpuHour({ capital: 100_000, years: 5, rate: 0.08, price: 0.08, busy: 1 }).parts

const COLUMNS = [
  { name: 'machines', dollars: parts.hardware, color: C.violet },
  { name: 'building', dollars: parts.building, color: C.muted },
  { name: 'interest', dollars: full.interest, color: C.blue },
  { name: 'staff, care', dollars: parts.operations, color: C.orange },
  { name: 'electricity', dollars: parts.electricity, color: C.amber },
]

const STEPS = [
  {
    title: 'The machines',
    text: 'The servers wear out or go out of date in about five years. Spread over every hour of those years, they cost about $1.60 an hour.',
  },
  { title: 'The building', text: 'The building and its power gear last longer, here 15 years. They add about $0.23.' },
  { title: 'Interest', text: 'Someone lent the money for all of that and wants a yearly return. This adds about $0.57.' },
  { title: 'Staff and care', text: 'People, repairs, spare parts and insurance add about $0.34.' },
  {
    title: 'Electricity',
    text: 'The power for one GPU and its cooling costs about $0.16. It is the smallest stack. The total is about $2.90.',
  },
]

const FLOOR = 196
const PER_COIN = 0.1

export function CoinsViz() {
  return (
    <Stepper steps={STEPS} caption="The cost of one GPU for one hour. Every coin is 10 cents, rounded to whole coins.">
      {(step) => (
        <svg viewBox="0 0 360 236" role="img" aria-label={STEPS[step].text}>
          {COLUMNS.map((column, i) => {
            const cx = 38 + i * 71
            const coins = Math.round(column.dollars / PER_COIN)
            return (
              <g key={column.name} opacity={i <= step ? 1 : 0.12}>
                {Array.from({ length: coins }, (_, k) => (
                  <g key={k}>
                    <path
                      d={`M${cx - 24} ${FLOOR - 9 - k * 9}V${FLOOR - 2 - k * 9}A24 6 0 0 0 ${cx + 24} ${FLOOR - 2 - k * 9}V${FLOOR - 9 - k * 9}Z`}
                      fill={column.color}
                      stroke="var(--surface)"
                    />
                    <ellipse cx={cx} cy={FLOOR - 9 - k * 9} rx={24} ry={6} fill={column.color} stroke="var(--surface)" />
                  </g>
                ))}
                <text className="viz-text" x={cx} y={FLOOR - 24 - (coins - 1) * 9} textAnchor="middle" fontWeight={700}>
                  ${column.dollars.toFixed(2)}
                </text>
                <text className="viz-text" x={cx} y={222} textAnchor="middle">
                  {column.name}
                </text>
              </g>
            )
          })}
        </svg>
      )}
    </Stepper>
  )
}
