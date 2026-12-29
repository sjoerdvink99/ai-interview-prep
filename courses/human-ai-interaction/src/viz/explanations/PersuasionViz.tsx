import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { teamAccuracy, withExplanation } from '../../lib/verify'
import { percent } from '../parts'

const BASE = { whenRight: 0.75, whenWrong: 0.4 }
const AI = 0.8
const PERSON = 0.8

export function PersuasionViz() {
  const [persuasion, setPersuasion] = useState(0)
  const [insight, setInsight] = useState(0)
  const acceptance = withExplanation(BASE, persuasion, insight)
  const before = teamAccuracy(AI, PERSON, BASE)
  const after = teamAccuracy(AI, PERSON, acceptance)
  return (
    <Figure
      caption="An invented team in which the person and the AI are both right in 80% of cases. An explanation can persuade, which raises both bars, or give insight, which moves them apart."
      controls={
        <>
          <Slider
            label="it persuades"
            value={persuasion}
            onChange={setPersuasion}
            min={0}
            max={0.25}
            step={0.05}
            digits={2}
            color={C.rose}
          />
          <Slider label="it gives insight" value={insight} onChange={setInsight} min={0} max={0.25} step={0.05} digits={2} color={C.aqua} />
          <Divider />
          <Readout label="team without explanation" value={percent(before)} />
          <Readout label="team with explanation" value={percent(after)} color={after > before ? C.aqua : C.rose} />
        </>
      }
    >
      <Bars
        title="How often the person accepts the AI, in percent"
        values={[acceptance.whenRight * 100, acceptance.whenWrong * 100]}
        labels={['AI is right', 'AI is wrong']}
        domain={[0, 100]}
        digits={0}
        width={350}
        height={270}
        color={(i) => (i === 0 ? C.aqua : C.rose)}
      />
    </Figure>
  )
}
