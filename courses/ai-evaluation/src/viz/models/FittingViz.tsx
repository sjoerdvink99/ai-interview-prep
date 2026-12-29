import { useState } from 'react'
import { linspace, type Vec } from '@core/lib/math'
import { sigmoid, sum } from '../../lib/stats'
import { Chart } from '../Chart'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Path, Segment } from '@core/viz/Plane'
import { FIT_DIFFICULTIES, bestAbility, logLikelihood, logPrior } from './simulations'

export function FittingViz() {
  const [correct, setCorrect] = useState(4)
  const [guess, setGuess] = useState(0)
  const [prior, setPrior] = useState(false)
  const height = (ability: number) => logLikelihood(ability, correct) + (prior ? logPrior(ability) : 0)
  const expected = sum(FIT_DIFFICULTIES.map((difficulty) => sigmoid(guess - difficulty)))
  const unbounded = !prior && (correct === 0 || correct === 5)
  const best = bestAbility(correct, prior)
  return (
    <Figure
      caption="A model answers five questions with difficulties −2, −1, 0, 1 and 2. The curve scores every possible ability by how well it explains the answers. Higher is better. The model gets the easiest questions right first."
      controls={
        <>
          <Slider label="Right answers out of 5" value={correct} onChange={setCorrect} min={0} max={5} step={1} digits={0} />
          <Slider label="Your guess of the ability" value={guess} onChange={setGuess} min={-4} max={4} step={0.1} color={C.orange} />
          <Toggle label="Add a prior" checked={prior} onChange={setPrior} />
          <Divider />
          <Readout label="Right answers observed" value={correct} />
          <Readout label="Right answers your guess expects" value={expected.toFixed(1)} color={C.orange} />
          <Readout label="Best ability" value={unbounded ? 'None' : best.toFixed(2)} color={C.aqua} />
        </>
      }
    >
      <Chart
        x={{ range: [-4, 4], ticks: [-4, -2, 0, 2, 4], label: 'Ability' }}
        y={{ range: [-14, 0], ticks: [-12, -8, -4, 0], label: prior ? 'Log-likelihood plus log-prior' : 'Log-likelihood' }}
      >
        <Path
          points={linspace(-4, 4, 161)
            .map((x): Vec => [x, height(x)])
            .filter(([, y]) => y >= -14)}
          color={C.blue}
        />
        {!unbounded && (
          <>
            <Segment from={[best, -14]} to={[best, height(best)]} color={C.aqua} />
            <Dot at={[best, height(best)]} color={C.aqua} r={6} />
          </>
        )}
        {height(guess) >= -14 && <Dot at={[guess, height(guess)]} color={C.orange} r={6} />}
      </Chart>
    </Figure>
  )
}
