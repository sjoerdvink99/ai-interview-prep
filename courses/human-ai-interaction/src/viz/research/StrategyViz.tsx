import { useState } from 'react'
import { Choices, Detail } from '@core/viz/Choices'
import { ControlLabel, Figure } from '@core/viz/Figure'

const STRATEGIES = {
  show: {
    claim: 'My system makes new things possible.',
    name: 'Demonstration',
    text: 'Show what can be made with it. Build several different examples, or rebuild known ones with less work.',
    good: 'Shows range and power',
    gap: 'You made the examples, so we do not know if others can',
  },
  use: {
    claim: 'Other people can use it.',
    name: 'Usage',
    text: 'Let people outside the team work with it, in the lab or in their own work for some weeks.',
    good: 'Shows what is hard to learn and what people really do',
    gap: 'An hour in a lab says little about daily use',
  },
  bench: {
    claim: 'It is fast or accurate enough.',
    name: 'Technical benchmark',
    text: 'Measure speed, accuracy or size against a limit or another system.',
    good: 'Exact and easy to repeat',
    gap: 'Says nothing about people',
  },
  rules: {
    claim: 'The design follows good principles.',
    name: 'Heuristics',
    text: 'Go through a list of accepted criteria and show how the design meets them.',
    good: 'Cheap, and helps early on',
    gap: 'Easy to be kind to your own work',
  },
} as const
type Strategy = keyof typeof STRATEGIES

export function StrategyViz() {
  const [strategy, setStrategy] = useState<Strategy>('show')
  const { name, text, good, gap } = STRATEGIES[strategy]
  return (
    <Figure
      caption="The four strategies found by Ledo et al. (2018) in 68 papers on toolkits. The strong and weak points are a short version in our words."
      controls={
        <Detail
          title={name}
          text={text}
          facts={[
            ['Strong point', good],
            ['Weak point', gap],
          ]}
        />
      }
    >
      <div className="figure-stack">
        <ControlLabel>What do you want to claim?</ControlLabel>
        <Choices
          options={(Object.keys(STRATEGIES) as Strategy[]).map((value) => ({ value, label: STRATEGIES[value].claim }))}
          value={strategy}
          onChange={setStrategy}
        />
      </div>
    </Figure>
  )
}
