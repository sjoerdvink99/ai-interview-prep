import { useState } from 'react'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Text } from '@core/viz/drawing'
import { leftForPerson, TASK_LIST } from '../../lib/automation'
import { percent } from '../parts'

export function IronyViz() {
  const [automated, setAutomated] = useState(0)
  const left = leftForPerson(automated)
  return (
    <Figure
      caption="Twenty invented tasks, from easy to hard. Taller bars take more minutes. Machines take over the easiest tasks first."
      controls={
        <>
          <Slider label="tasks automated" value={automated} onChange={setAutomated} min={0} max={19} step={1} digits={0} color={C.aqua} />
          <Divider />
          <Readout label="tasks left for you" value={left.tasks} color={C.violet} />
          <Readout label="minutes per task" value={left.averageMinutes.toFixed(1)} color={C.rose} />
          <Readout label="practice you still get" value={percent(left.practice)} />
        </>
      }
    >
      <svg viewBox="0 0 360 230" role="img" aria-label={`${left.tasks} tasks left, ${left.averageMinutes.toFixed(1)} minutes each`}>
        {TASK_LIST.map(({ task, minutes }) => (
          <rect
            key={task}
            x={10 + task * 17}
            y={180 - minutes * 24}
            width={13}
            height={minutes * 24}
            rx={3}
            fill={task < automated ? C.aqua : C.violet}
            opacity={task < automated ? 0.35 : 1}
          />
        ))}
        <line x1={8} x2={352} y1={181} y2={181} stroke={C.faint} strokeWidth={2} />
        <Text x={36} y={202}>
          easy
        </Text>
        <Text x={328} y={202}>
          hard
        </Text>
        <Text x={100} y={224} color={C.aqua} bold>
          the machine
        </Text>
        <Text x={260} y={224} color={C.violet} bold>
          you
        </Text>
      </svg>
    </Figure>
  )
}
