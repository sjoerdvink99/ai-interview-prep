import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { badRates } from './models'

const COLORS = [C.blue, C.orange]

export function AwarenessViz() {
  const [spotsTest, setSpotsTest] = useState(80)
  const [falseAlarm, setFalseAlarm] = useState(20)
  const [badWatched, setBadWatched] = useState(1)
  const [badUnwatched, setBadUnwatched] = useState(10)
  const { test, use } = badRates({ spotsTest: spotsTest / 100, falseAlarm: falseAlarm / 100, badWatched, badUnwatched })
  return (
    <Figure
      caption="An invented model that acts on what it believes. The first two sliders set how often it believes it is being tested. The last two set how often it behaves badly under each belief. All values are percentages."
      controls={
        <>
          <Slider label="Thinks a test is a test" value={spotsTest} onChange={setSpotsTest} min={0} max={100} step={5} digits={0} />
          <Slider label="Thinks real use is a test" value={falseAlarm} onChange={setFalseAlarm} min={0} max={100} step={5} digits={0} />
          <Slider
            label="Bad when it thinks it is tested"
            value={badWatched}
            onChange={setBadWatched}
            min={0}
            max={20}
            step={1}
            digits={0}
          />
          <Slider
            label="Bad when it thinks it is real"
            value={badUnwatched}
            onChange={setBadUnwatched}
            min={0}
            max={20}
            step={1}
            digits={0}
          />
          <Divider />
          <Readout
            label="Real use compared with the test"
            value={test > 0 ? `${fmt(use / test, 1)} times` : 'No bad behavior in the test'}
          />
        </>
      }
    >
      <Bars
        values={[test, use]}
        labels={['In the test', 'In real use']}
        domain={[0, 20]}
        digits={1}
        color={(i) => COLORS[i]}
        height={280}
        title="Bad behavior (% of conversations)"
      />
    </Figure>
  )
}
