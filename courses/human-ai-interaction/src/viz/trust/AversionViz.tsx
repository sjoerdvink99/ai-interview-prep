import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { forecastErrors, mean } from '../../lib/reliance'

const ROUNDS = 12
const MODEL = forecastErrors(ROUNDS, 7, 14)
const PERSON = forecastErrors(ROUNDS, 21, 24)

export function AversionViz() {
  const [round, setRound] = useState(1)
  const model = MODEL.slice(0, round)
  const person = PERSON.slice(0, round)
  const shown = (values: readonly number[]) => range(ROUNDS).map((i) => (i < round ? values[i] : 0))
  const lost = model.filter((error, i) => error > person[i]).length
  return (
    <Figure
      caption="Invented forecasts. Each bar is the size of the mistake in one round. Lower is better."
      controls={
        <>
          <button className="button" onClick={() => setRound(round === ROUNDS ? 1 : round + 1)}>
            {round === ROUNDS ? 'Start again' : 'Next round'}
          </button>
          <Divider />
          <Readout label="model, last mistake" value={model[round - 1].toFixed(0)} color={C.blue} />
          <Readout label="person, last mistake" value={person[round - 1].toFixed(0)} color={C.violet} />
          <Readout label="model, average" value={mean(model).toFixed(1)} color={C.blue} />
          <Readout label="person, average" value={mean(person).toFixed(1)} color={C.violet} />
          <Readout label="rounds the model lost" value={`${lost} of ${round}`} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="Model"
          values={shown(MODEL)}
          labels={range(ROUNDS).map((i) => `${i + 1}`)}
          domain={[0, 50]}
          digits={0}
          hideZeros
          width={360}
          height={140}
          color={C.blue}
          highlight={round - 1}
        />
        <Bars
          title="Person"
          values={shown(PERSON)}
          labels={range(ROUNDS).map((i) => `${i + 1}`)}
          domain={[0, 50]}
          digits={0}
          hideZeros
          width={360}
          height={140}
          color={C.violet}
          highlight={round - 1}
        />
      </div>
    </Figure>
  )
}
