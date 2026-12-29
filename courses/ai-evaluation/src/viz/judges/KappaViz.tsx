import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { agreement } from './model'

export function KappaViz() {
  const [share, setShare] = useState(50)
  const [accuracy, setAccuracy] = useState(90)
  const result = agreement(share / 100, accuracy / 100)
  const percent = (value: number) => Math.round(value * 100)
  return (
    <Figure
      caption="Two invented raters judge the same 100 answers as good or bad. Each one is right equally often, and they make their mistakes independently. The table shows the average result."
      controls={
        <>
          <Slider label="Answers that are good (%)" value={share} onChange={setShare} min={50} max={95} step={5} digits={0} />
          <Slider label="How often a rater is right (%)" value={accuracy} onChange={setAccuracy} min={50} max={100} step={5} digits={0} />
          <Divider />
          <Readout label="Raters agree" value={`${percent(result.observed)}%`} color={C.blue} />
          <Readout label="Expected by luck" value={`${percent(result.chance)}%`} color={C.faint} />
          <Readout label="Kappa" value={result.kappa.toFixed(2)} color={C.aqua} />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="Agreement (%) and kappa (× 100)"
          values={[percent(result.observed), percent(result.chance), percent(result.kappa)]}
          labels={['They agree', 'By luck alone', 'Kappa']}
          domain={[0, 100]}
          digits={0}
          color={(i) => [C.blue, C.faint, C.aqua][i]}
        />
        <table className="answer-table">
          <thead>
            <tr>
              <th>Of 100 answers</th>
              <th>Rater 2 says good</th>
              <th>Rater 2 says bad</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Rater 1 says good</td>
              <td>{(result.bothGood * 100).toFixed(1)}</td>
              <td>{(result.split * 100).toFixed(1)}</td>
            </tr>
            <tr>
              <td>Rater 1 says bad</td>
              <td>{(result.split * 100).toFixed(1)}</td>
              <td>{(result.bothBad * 100).toFixed(1)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Figure>
  )
}
