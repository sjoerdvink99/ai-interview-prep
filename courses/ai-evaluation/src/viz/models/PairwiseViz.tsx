import { useState } from 'react'
import { ControlLabel, Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { PLAYERS, VOTES, rankPlayers, toElo, type VoteSet } from './simulations'

const percent = (value: number) => `${Math.round(value * 100)}%`
const SETS = Object.entries(VOTES).map(([value, { label }]) => ({ value: value as VoteSet, label }))

export function PairwiseViz() {
  const [name, setName] = useState<VoteSet>('even')
  const { strengths, winRates, pairs } = rankPlayers(name)
  return (
    <Figure
      caption="Invented votes between three models. The ratings come from a Bradley-Terry fit, shown on the Elo scale with an average of 1500. A highlighted row is a pair where the fit misses the votes by more than 10 points."
      controls={
        <>
          <ControlLabel>Votes</ControlLabel>
          <Segmented options={SETS} value={name} onChange={setName} />
        </>
      }
    >
      <div className="figure-stack">
        <table className="answer-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>Share of votes won</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {PLAYERS.map((player, i) => (
              <tr key={player}>
                <td>{player}</td>
                <td>{percent(winRates[i])}</td>
                <td className="grade" style={{ color: C.blue }}>
                  {Math.round(toElo(strengths[i]))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <table className="answer-table">
          <thead>
            <tr>
              <th>Pair</th>
              <th>Votes</th>
              <th>First one won</th>
              <th>Fit predicts</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map(({ i, j, votes, observed, predicted }) => (
              <tr key={`${i}${j}`} className={Math.abs(observed - predicted) > 0.1 ? 'is-wrong' : ''}>
                <td>
                  {PLAYERS[i]} against {PLAYERS[j]}
                </td>
                <td>{votes}</td>
                <td>{percent(observed)}</td>
                <td>{percent(predicted)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  )
}
