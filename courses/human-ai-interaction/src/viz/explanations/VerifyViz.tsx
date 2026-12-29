import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { cheapest, strategyCosts, type Strategy } from '../../lib/verify'

const KEYS: readonly Strategy[] = ['follow', 'check', 'do']
const NAMES: Record<Strategy, string> = { follow: 'just follow', check: 'check it', do: 'do it myself' }

export function VerifyViz() {
  const [doing, setDoing] = useState(10)
  const [checking, setChecking] = useState(9)
  const [mistake, setMistake] = useState(30)
  const [aiAccuracy, setAiAccuracy] = useState(0.8)
  const costs = strategyCosts({ doing, checking, mistake, aiAccuracy })
  const best = cheapest(costs)
  return (
    <Figure
      caption="Average cost of three choices, in minutes. If you check and find a mistake, you do the task yourself. This is a simple model of our own, based on the idea in Vasconcelos et al. (2023)."
      controls={
        <>
          <Slider
            label="minutes to do it yourself"
            value={doing}
            onChange={setDoing}
            min={1}
            max={30}
            step={1}
            digits={0}
            color={C.violet}
          />
          <Slider label="minutes to check" value={checking} onChange={setChecking} min={0} max={30} step={1} digits={0} color={C.aqua} />
          <Slider label="a mistake costs" value={mistake} onChange={setMistake} min={0} max={120} step={5} digits={0} color={C.rose} />
          <Slider
            label="AI accuracy"
            value={aiAccuracy}
            onChange={setAiAccuracy}
            min={0.5}
            max={0.99}
            step={0.01}
            digits={2}
            color={C.blue}
          />
          <Divider />
          <Readout label="cheapest choice" value={NAMES[best]} color={C.aqua} />
        </>
      }
    >
      <Bars
        values={KEYS.map((key) => costs[key])}
        labels={KEYS.map((key) => NAMES[key])}
        domain={[0, 45]}
        digits={1}
        width={350}
        height={280}
        color={(i) => (KEYS[i] === best ? C.aqua : C.muted)}
      />
    </Figure>
  )
}
