import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { luckiestScore } from '../../lib/limits'

export function LuckViz() {
  const [candidates, setCandidates] = useState(1)
  const [tasks, setTasks] = useState(50)
  const lucky = 100 * luckiestScore(candidates, tasks)
  return (
    <Figure
      caption="All versions in this figure are equally good. Each one solves half of all possible tasks. The left bar shows the average test score of the version that scored best."
      controls={
        <>
          <Slider
            label="versions tried"
            value={candidates}
            onChange={setCandidates}
            min={1}
            max={100}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Slider label="tasks in the test" value={tasks} onChange={setTasks} min={10} max={500} step={10} digits={0} color={C.blue} />
          <Readout label="progress that is only luck" value={`+${(lucky - 50).toFixed(1)}`} color={C.rose} />
        </>
      }
    >
      <Bars
        values={[lucky, 50]}
        labels={['on the test you picked with', 'on new tasks']}
        domain={[0, 100]}
        digits={1}
        color={(i) => (i ? C.aqua : C.rose)}
        width={360}
        height={240}
      />
    </Figure>
  )
}
