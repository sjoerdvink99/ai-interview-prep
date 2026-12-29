import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { ControlLabel, Divider, Figure, Segmented } from '@core/viz/Figure'
import { ANIMALS, differences, FEATURES, type Animal, type Feature } from '../../lib/contrast'

const NAMES = Object.keys(ANIMALS) as Animal[]

const phrase = (feature: Feature, value: string) => {
  if (value === 'yes') return feature === 'stinger' ? 'a stinger' : 'compound eyes'
  if (value === 'no') return feature === 'stinger' ? 'no stinger' : 'no compound eyes'
  return value === '0' ? `no ${feature}` : `${value} ${feature}`
}

export function ContrastViz() {
  const [fact, setFact] = useState<Animal>('fly')
  const [foil, setFoil] = useState<Animal>('bee')
  const reasons = differences(fact, foil)
  return (
    <Figure
      caption="A made-up insect recognizer, with the features from Table 1 of Miller (2019). Marked rows differ between the two animals."
      controls={
        <>
          <ControlLabel>The system says it is a</ControlLabel>
          <Segmented options={NAMES} value={fact} onChange={setFact} />
          <ControlLabel>You expected a</ControlLabel>
          <Segmented options={NAMES} value={foil} onChange={setFoil} />
          <Divider />
          {fact === foil ? (
            <Detail title="No surprise" text="The answer is what you expected. Most people would not ask why." />
          ) : (
            <Detail
              title={`Why a ${fact} and not a ${foil}?`}
              text={`It has ${reasons.map((feature) => phrase(feature, ANIMALS[fact][feature])).join(', ')}.`}
              facts={[['Length of the explanation', `${reasons.length} of ${FEATURES.length} features`]]}
            />
          )}
        </>
      }
    >
      <table style={{ width: '100%' }}>
        <thead>
          <tr>
            <th scope="col">Feature</th>
            <th scope="col">{fact}</th>
            <th scope="col">{foil}</th>
          </tr>
        </thead>
        <tbody>
          {FEATURES.map((feature) => {
            const differs = ANIMALS[fact][feature] !== ANIMALS[foil][feature]
            return (
              <tr
                key={feature}
                style={{
                  background: differs ? 'color-mix(in srgb, var(--accent) 16%, transparent)' : undefined,
                  opacity: differs ? 1 : 0.5,
                }}
              >
                <td>{feature}</td>
                <td>{ANIMALS[fact][feature]}</td>
                <td>{ANIMALS[foil][feature]}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Figure>
  )
}
