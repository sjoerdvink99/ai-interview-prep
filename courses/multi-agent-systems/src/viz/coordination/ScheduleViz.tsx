import { useState } from 'react'
import { finishTime, JOB, longestChain, schedule, totalWork } from '../../lib/teamwork'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Text } from '@core/viz/drawing'

const COLORS: Record<string, string> = { plan: C.violet, check: C.amber, write: C.orange }
const colorOf = (id: string) => COLORS[id] ?? C.blue
const LEFT = 34
const x = (minute: number) => LEFT + minute * 13.2
const ROW = 32

export function ScheduleViz() {
  const [agents, setAgents] = useState(1)
  const [handoff, setHandoff] = useState(0)
  const slots = schedule(JOB, agents, handoff)
  const end = finishTime(slots)
  const height = 5 * ROW + 44

  return (
    <Figure
      caption="Each row is one agent and each block is one task. Time runs to the right, in minutes. The dashed line is the longest chain, which no team can beat. The task times are invented."
      controls={
        <>
          <Slider label="agents" value={agents} onChange={setAgents} min={1} max={5} step={1} digits={0} color={C.aqua} />
          <Slider label="minutes per handover" value={handoff} onChange={setHandoff} min={0} max={3} step={1} digits={0} color={C.rose} />
          <Divider />
          <Readout label="total work" value={`${totalWork(JOB)} min`} />
          <Readout label="longest chain" value={`${longestChain(JOB)} min`} />
          <Readout label="finished after" value={`${end} min`} color={C.aqua} />
          <Readout label="times faster" value={(totalWork(JOB) / end).toFixed(1)} color={C.aqua} />
        </>
      }
    >
      <svg viewBox={`0 0 360 ${height}`} role="img" aria-label={`${agents} agents finish after ${end} minutes`}>
        {range(5).map((agent) => (
          <Agent key={agent} x={14} y={34 + agent * ROW} size={9} faded={agent >= agents} />
        ))}
        {slots.map((slot) => (
          <g key={slot.id}>
            <rect
              x={x(slot.start) + 1}
              y={20 + slot.agent * ROW}
              width={x(slot.end) - x(slot.start) - 2}
              height={ROW - 6}
              rx={4}
              fill={colorOf(slot.id)}
              opacity={0.28}
            />
            <Text x={(x(slot.start) + x(slot.end)) / 2} y={37 + slot.agent * ROW} color={C.ink}>
              {slot.id.replace('search ', 's')}
            </Text>
          </g>
        ))}
        <line x1={x(longestChain(JOB))} x2={x(longestChain(JOB))} y1={12} y2={height - 22} stroke={C.ink} strokeDasharray="4 4" />
        {[0, 4, 8, 12, 16, 20, 24].map((minute) => (
          <Text key={minute} x={x(minute)} y={height - 6}>
            {minute}
          </Text>
        ))}
      </svg>
    </Figure>
  )
}
