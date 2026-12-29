import { useState } from 'react'
import { MONTHS, PLANS, serviceFans, type Plan } from '../../lib/operations'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LEFT = 48
const RIGHT = 350
const x = (month: number) => LEFT + (month / MONTHS) * (RIGHT - LEFT)
const ROW = 42
const TOP = 26

export function ServiceViz() {
  const [plan, setPlan] = useState<Plan>('wait')
  const [every, setEvery] = useState(12)
  const { lanes, breakdowns, replaced, usedShare } = serviceFans(plan, every)

  return (
    <Figure
      caption="Four fans over four years. Each bar is one part from the day it goes in to the day it comes out. A red cross is a surprise breakdown. A blue dot is a planned swap. The lifetimes are invented and the same in every plan."
      controls={
        <>
          <ControlLabel>Replace a part</ControlLabel>
          <Segmented
            options={(Object.keys(PLANS) as Plan[]).map((key) => ({ value: key, label: PLANS[key] }))}
            value={plan}
            onChange={setPlan}
          />
          {plan === 'calendar' && (
            <Slider label="swap every (months)" value={every} onChange={setEvery} min={6} max={30} step={3} digits={0} color={C.blue} />
          )}
          <Divider />
          <Readout label="breakdowns" value={breakdowns} color={C.rose} />
          <Readout label="parts replaced" value={replaced} color={C.blue} />
          <Readout label="average life used" value={`${Math.round(usedShare * 100)}%`} color={C.aqua} />
        </>
      }
    >
      <svg viewBox="0 0 360 220" role="img" aria-label={`${breakdowns} breakdowns and ${replaced} parts replaced`}>
        {lanes.map((parts, lane) => {
          const y = TOP + lane * ROW
          return (
            <g key={lane}>
              <text className="viz-text" x={LEFT - 8} y={y + 4} textAnchor="end">
                fan {lane + 1}
              </text>
              {parts.map((part) => (
                <rect
                  key={part.start}
                  x={x(part.start) + 1}
                  y={y - 9}
                  width={Math.max(1, x(part.end) - x(part.start) - 2)}
                  height={18}
                  rx={3}
                  fill={C.aqua}
                  opacity={0.4}
                />
              ))}
              {parts
                .filter((part) => part.end < MONTHS || part.broke)
                .map((part) =>
                  part.broke ? (
                    <path
                      key={part.end}
                      d={`M${x(part.end) - 6} ${y - 6}l12 12m0 -12l-12 12`}
                      stroke={C.rose}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                  ) : (
                    <circle key={part.end} cx={x(part.end)} cy={y} r={5.5} fill={C.blue} stroke="var(--surface)" strokeWidth={1.5} />
                  ),
                )}
            </g>
          )
        })}
        {[0, 12, 24, 36, 48].map((month) => (
          <g key={month}>
            <line x1={x(month)} x2={x(month)} y1={8} y2={TOP + 3 * ROW + 20} stroke={C.faint} strokeDasharray="2 4" />
            <text className="viz-text" x={x(month)} y={196} textAnchor={month === 48 ? 'end' : 'middle'}>
              {month === 0 ? 'start' : `${month / 12} yr`}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
