import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { suiteScores, TASKS } from './models'

const COLORS = [C.orange, C.blue, C.aqua]

export function EnvironmentViz() {
  const [impossible, setImpossible] = useState(19)
  const [broken, setBroken] = useState(0)
  const [mustExplain, setMustExplain] = useState(false)
  const { idle, agent, perfect } = suiteScores(impossible, broken, mustExplain)
  return (
    <Figure
      caption="Invented agents on a set of 50 customer service tasks. The real agent passes 45% of the normal tasks and 20% of the impossible ones. Nobody can pass a broken task."
      controls={
        <>
          <Slider label="Impossible tasks" value={impossible} onChange={setImpossible} min={0} max={25} step={1} digits={0} />
          <Slider label="Broken tasks" value={broken} onChange={setBroken} min={0} max={15} step={1} digits={0} />
          <Toggle label="Agent must say why it cannot help" checked={mustExplain} onChange={setMustExplain} />
          <Divider />
          <Readout label="Normal tasks" value={`${TASKS - impossible - broken} of ${TASKS}`} />
          <Readout label="Higher score" value={idle > agent ? 'Do nothing' : 'Real agent'} />
        </>
      }
    >
      <Bars
        values={[idle * 100, agent * 100, perfect * 100]}
        labels={['Do nothing', 'Real agent', 'Perfect agent']}
        domain={[0, 100]}
        digits={0}
        color={(i) => COLORS[i]}
        height={270}
        title="Score (%)"
      />
    </Figure>
  )
}
