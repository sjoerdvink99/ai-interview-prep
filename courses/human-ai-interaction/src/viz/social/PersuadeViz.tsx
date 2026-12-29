import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { applyOddsRatio } from '../../lib/social'
import { percent } from '../parts'

export function PersuadeViz() {
  const [chance, setChance] = useState(0.5)
  const [ratio, setRatio] = useState(1.81)
  const after = applyOddsRatio(chance, ratio)
  return (
    <Figure
      caption="What higher odds mean for a chance. The starting ratio of 1.81 is the result of Salvi et al. (2025) for GPT-4 with personal data. Other values are for playing."
      controls={
        <>
          <Slider
            label="chance with a human opponent"
            value={chance}
            onChange={setChance}
            min={0.05}
            max={0.95}
            step={0.05}
            digits={2}
            color={C.violet}
          />
          <Slider label="odds are multiplied by" value={ratio} onChange={setRatio} min={1} max={3} step={0.01} digits={2} color={C.blue} />
          <Divider />
          <Readout label="chance with the AI" value={percent(after)} color={C.blue} />
          <Readout label="difference in points" value={((after - chance) * 100).toFixed(0)} />
        </>
      }
    >
      <Bars
        title="Chance to move you closer to its view, in percent"
        values={[chance * 100, after * 100]}
        labels={['human', 'AI']}
        domain={[0, 100]}
        digits={0}
        width={340}
        height={260}
        color={(i) => (i === 0 ? C.violet : C.blue)}
      />
    </Figure>
  )
}
