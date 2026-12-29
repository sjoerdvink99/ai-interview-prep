import { useMemo, useState } from 'react'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Segment } from '@core/viz/Plane'
import { averageGain, eloError, TRUE_ELO, variantScores } from './model'

export function BestOfNViz() {
  const [variants, setVariants] = useState(10)
  const [votes, setVotes] = useState(500)
  const [seed, setSeed] = useState(4)
  const scores = useMemo(() => variantScores(variants, votes, seed), [variants, votes, seed])
  const best = scores.indexOf(Math.max(...scores))
  return (
    <Figure
      caption="Every dot is a private test of the same model. The true rating is always 1200. The scores differ only because each test uses a limited number of votes. The company publishes the best one."
      controls={
        <>
          <Slider label="Private tests" value={variants} onChange={setVariants} min={1} max={30} step={1} digits={0} />
          <Slider label="Votes per test" value={votes} onChange={setVotes} min={100} max={4000} step={100} digits={0} />
          <button className="button" onClick={() => setSeed(seed + 1)}>
            Test again
          </button>
          <Divider />
          <Readout label="Published score" value={Math.round(scores[best])} color={C.orange} />
          <Readout label="True score" value={TRUE_ELO} color={C.aqua} />
          <Readout label="Normal error of one test" value={`± ${eloError(votes).toFixed(0)}`} />
          <Readout label="Average free gain" value={`${averageGain(variants, votes).toFixed(0)} points`} color={C.orange} />
        </>
      }
    >
      <Chart
        x={{ range: [0, 31], ticks: [1, 10, 20, 30], label: 'Private test' }}
        y={{ range: [1100, 1300], ticks: [1100, 1150, 1200, 1250, 1300], label: 'Rating' }}
      >
        <Segment from={[0, TRUE_ELO]} to={[31, TRUE_ELO]} color={C.aqua} />
        {scores.map((score, i) => (
          <Dot key={i} at={[i + 1, Math.min(1300, Math.max(1100, score))]} color={i === best ? C.orange : C.muted} r={i === best ? 7 : 5} />
        ))}
        <Label at={[best + 1, Math.min(1300, scores[best])]} dy={-13} color={C.orange} plain>
          published
        </Label>
      </Chart>
    </Figure>
  )
}
