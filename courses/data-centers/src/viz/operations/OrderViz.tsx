import { useState } from 'react'
import { CAPACITY_KW, orderDate, USED_KW } from '../../lib/operations'
import { fmtPower } from '../../lib/facility'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const LEFT = 14
const RIGHT = 350
const TOP = 34
const BOTTOM = 206
const SPAN = 36
const MAX_KW = 6000
const x = (month: number) => LEFT + (month / SPAN) * (RIGHT - LEFT)
const y = (kw: number) => BOTTOM - (Math.min(kw, MAX_KW) / MAX_KW) * (BOTTOM - TOP)

export function OrderViz() {
  const [growth, setGrowth] = useState(100)
  const [lead, setLead] = useState(9)
  const { fullIn, orderIn, late, shortKW } = orderDate(growth, lead)
  const arrives = late ? lead : fullIn
  const demandEnds = Math.min(SPAN, (MAX_KW - USED_KW) / growth)
  const needAtArrival = USED_KW + growth * arrives

  return (
    <Figure
      caption="The violet line is the power your computers need. The gray block is what the hall can give. New equipment takes months to arrive, so the order has to leave long before the hall is full."
      controls={
        <>
          <Slider
            label="growth (kW each month)"
            value={growth}
            onChange={setGrowth}
            min={50}
            max={300}
            step={25}
            digits={0}
            color={C.violet}
          />
          <Slider label="delivery time (months)" value={lead} onChange={setLead} min={3} max={30} step={1} digits={0} color={C.amber} />
          <Divider />
          <Readout label="hall full in" value={`${fullIn.toFixed(0)} months`} color={C.muted} />
          <Readout
            label="order"
            value={late ? `${Math.ceil(-orderIn)} months ago` : orderIn < 0.5 ? 'today' : `in ${orderIn.toFixed(0)} months`}
            color={late ? C.rose : C.amber}
          />
          <Readout label="short at delivery" value={shortKW > 0 ? fmtPower(shortKW) : 'nothing'} color={C.rose} />
        </>
      }
    >
      <svg viewBox="0 0 360 250" role="img" aria-label={late ? 'The order is already late' : `Order within ${orderIn.toFixed(0)} months`}>
        <rect x={LEFT} y={y(CAPACITY_KW)} width={RIGHT - LEFT} height={BOTTOM - y(CAPACITY_KW)} fill={C.muted} opacity={0.18} />
        <rect
          x={x(arrives)}
          y={y(MAX_KW)}
          width={Math.max(0, RIGHT - x(arrives))}
          height={y(CAPACITY_KW) - y(MAX_KW)}
          fill={C.aqua}
          opacity={0.15}
        />
        {late && (
          <path d={`M${x(fullIn)} ${y(CAPACITY_KW)}L${x(arrives)} ${y(needAtArrival)}V${y(CAPACITY_KW)}Z`} fill={C.rose} opacity={0.55} />
        )}
        <path
          d={`M${x(0)} ${y(USED_KW)}L${x(demandEnds)} ${y(USED_KW + growth * demandEnds)}`}
          stroke={C.violet}
          strokeWidth={3}
          fill="none"
        />
        <line x1={LEFT} x2={RIGHT} y1={y(CAPACITY_KW)} y2={y(CAPACITY_KW)} stroke={C.muted} strokeWidth={2} />
        <text className="viz-text" x={RIGHT - 4} y={y(CAPACITY_KW) + 18} textAnchor="end">
          hall gives 3 MW
        </text>
        <text className="viz-text" x={RIGHT - 4} y={TOP - 6} textAnchor="end">
          new equipment
        </text>
        <line x1={LEFT} x2={RIGHT} y1={BOTTOM} y2={BOTTOM} stroke={C.faint} />
        {!late && (
          <g>
            <path d={`M${x(orderIn)} ${BOTTOM - 14}H${x(fullIn)}`} stroke={C.amber} strokeWidth={6} strokeLinecap="round" />
            <circle cx={x(orderIn)} cy={BOTTOM - 14} r={7} fill={C.amber} stroke="var(--surface)" strokeWidth={2} />
          </g>
        )}
        {late && (
          <g>
            <path d={`M${x(0)} ${BOTTOM - 14}H${x(lead)}`} stroke={C.amber} strokeWidth={6} strokeLinecap="round" />
            <circle cx={x(0)} cy={BOTTOM - 14} r={7} fill={C.rose} stroke="var(--surface)" strokeWidth={2} />
          </g>
        )}
        {[0, 12, 24, 36].map((month) => (
          <text
            key={month}
            className="viz-text"
            x={x(month)}
            y={BOTTOM + 20}
            textAnchor={month === 0 ? 'start' : month === 36 ? 'end' : 'middle'}
          >
            {month === 0 ? 'today' : `${month} months`}
          </text>
        ))}
        <text className="viz-text" x={180} y={BOTTOM + 40} textAnchor="middle">
          dot is the order, amber bar is the wait
        </text>
      </svg>
    </Figure>
  )
}
