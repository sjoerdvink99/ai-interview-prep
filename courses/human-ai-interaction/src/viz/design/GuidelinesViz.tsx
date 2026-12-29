import { useState } from 'react'
import { Choices, Detail } from '@core/viz/Choices'
import { ControlLabel, Figure, Segmented } from '@core/viz/Figure'

const PHASES = ['Start', 'During', 'Wrong', 'Over time'] as const
type Phase = (typeof PHASES)[number]

const GUIDELINES: Record<Phase, readonly (readonly [string, string])[]> = {
  Start: [
    ['Make clear what the system can do', 'The assistant shows five things you can ask, and not an empty box.'],
    ['Make clear how well the system can do what it can do', '"We think you will like this" instead of "You will love this".'],
  ],
  During: [
    ['Time services based on context', 'No tips while you are giving a presentation.'],
    ['Show contextually relevant information', 'When you search for a film, you see the times in a cinema near you.'],
    ['Match relevant social norms', 'An assistant for doctors does not joke about a diagnosis.'],
    ['Mitigate social biases', 'Autocomplete does not assume that a nurse is a woman.'],
  ],
  Wrong: [
    ['Support efficient invocation', 'One key brings up the suggestion when the system stayed silent.'],
    ['Support efficient dismissal', 'You keep typing and the suggestion disappears.'],
    ['Support efficient correction', 'You can change one wrong word without starting again.'],
    ['Scope services when in doubt', 'Three options when the system is not sure, and one when it is.'],
    ['Make clear why the system did what it did', '"Shown because you listened to this artist."'],
  ],
  'Over time': [
    ['Remember recent interactions', 'You can say "the second one", and it knows what you mean.'],
    ['Learn from user behavior', 'Messages you always open move to the top.'],
    ['Update and adapt cautiously', 'The menu does not reorder itself every day.'],
    ['Encourage granular feedback', 'You can mark one sentence as wrong, and not only the whole answer.'],
    ['Convey the consequences of user actions', '"You will see fewer posts like this."'],
    ['Provide global controls', 'One page where you decide what the system may remember.'],
    ['Notify users about changes', 'A short note tells you that the model was updated and what is different.'],
  ],
}

const numberOf = (phase: Phase, i: number) =>
  PHASES.slice(0, PHASES.indexOf(phase)).reduce((sum, p) => sum + GUIDELINES[p].length, 0) + i + 1

export function GuidelinesViz() {
  const [phase, setPhase] = useState<Phase>('Start')
  const [index, setIndex] = useState(0)
  const [name, example] = GUIDELINES[phase][index]
  return (
    <Figure
      caption="The 18 guidelines of Amershi et al. (2019), in the order of the paper. The examples are ours."
      controls={
        <>
          <Detail title={`Guideline ${numberOf(phase, index)}`} text={name} facts={[['Example', example]]} />
        </>
      }
    >
      <div className="figure-stack">
        <Segmented
          options={PHASES}
          value={phase}
          onChange={(next) => {
            setPhase(next)
            setIndex(0)
          }}
        />
        <ControlLabel>{`${GUIDELINES[phase].length} guidelines for this moment`}</ControlLabel>
        <Choices
          options={GUIDELINES[phase].map(([label], i) => ({ value: String(i), label: `${numberOf(phase, i)}. ${label}` }))}
          value={String(index)}
          onChange={(value) => setIndex(Number(value))}
        />
      </div>
    </Figure>
  )
}
