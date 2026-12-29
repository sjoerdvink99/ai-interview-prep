import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { CAUSES, correctedScore, countCauses, FAILURES } from './plan'

const COLORS = [C.blue, C.orange, C.rose, C.amber, C.violet]
const SHORT_LABELS = ['Missed detail', 'Bad grader', 'Invented', 'Unclear', 'Arithmetic']

export function ErrorViz() {
  const [read, setRead] = useState(10)
  const [fixGrader, setFixGrader] = useState(false)
  const [dropUnclear, setDropUnclear] = useState(false)
  const counts = countCauses(read)
  const most = Math.max(...counts)
  const leaders = CAUSES.filter((_, i) => counts[i] === most).map((cause) => cause.name)
  return (
    <Figure
      caption="An invented evaluation with 200 questions and 60 failed answers. Someone reads the failures in random order and writes down one cause for each. The bars count the causes found so far."
      controls={
        <>
          <Slider label="Failures read" value={read} onChange={setRead} min={5} max={FAILURES.length} step={5} digits={0} />
          <Readout label="Most common so far" value={leaders.join(', ')} />
          <Divider />
          <Toggle label="Correct the grader's mistakes" checked={fixGrader} onChange={setFixGrader} />
          <Toggle label="Remove unclear questions" checked={dropUnclear} onChange={setDropUnclear} />
          <Divider />
          <Readout label="Score" value={`${correctedScore(fixGrader, dropUnclear).toFixed(1)}%`} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="Failures by cause"
          values={counts}
          labels={SHORT_LABELS}
          domain={[0, 22]}
          digits={0}
          height={280}
          color={(i) => COLORS[i]}
        />
      </div>
    </Figure>
  )
}
