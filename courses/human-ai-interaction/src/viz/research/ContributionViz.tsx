import { useState } from 'react'
import { Choices, Detail } from '@core/viz/Choices'
import { Figure } from '@core/viz/Figure'

const KINDS = {
  empirical: {
    label: 'Empirical',
    text: 'You find out something new about people through a study or observation.',
    example: 'Explanations make people accept wrong advice',
    paper: 'Bansal et al., 2021',
    judged: 'Is the study sound, and does the finding matter?',
  },
  artifact: {
    label: 'Artifact',
    text: 'You build something new that shows what is possible.',
    example: 'Edit text with a language model by pointing at it',
    paper: 'Masson et al., 2024',
    judged: 'What can people do now that they could not do before?',
  },
  method: {
    label: 'Method',
    text: 'You give other researchers a better way to work.',
    example: 'Two numbers to measure reliance',
    paper: 'Schemmer et al., 2023',
    judged: 'Can others use it, and is it better than what they had?',
  },
  theory: {
    label: 'Theory',
    text: 'You offer a concept or model that explains or predicts.',
    example: 'The three gaps of envisioning',
    paper: 'Subramonyam et al., 2024',
    judged: 'Does it explain what was unclear before?',
  },
  dataset: {
    label: 'Data set',
    text: 'You collect data that others can build on.',
    example: '1,445 recorded writing sessions',
    paper: 'Lee, Liang and Yang, 2022',
    judged: 'Is it well made, and will others use it?',
  },
  survey: {
    label: 'Survey of papers',
    text: 'You bring many papers together and show patterns and gaps.',
    example: '106 studies of people with AI',
    paper: 'Vaccaro et al., 2024',
    judged: 'Is it complete, and do we learn more than from the single papers?',
  },
  opinion: {
    label: 'Opinion',
    text: 'You argue for a change in how the field thinks or works.',
    example: 'Do not replace participants with models',
    paper: 'Agnew et al., 2024',
    judged: 'Is the argument strong and well supported?',
  },
} as const
type Kind = keyof typeof KINDS

export function ContributionViz() {
  const [kind, setKind] = useState<Kind>('empirical')
  const { label, text, example, paper, judged } = KINDS[kind]
  return (
    <Figure
      caption="The seven kinds of contributions by Wobbrock and Kientz (2016), each with a paper from this course. The choice of examples is ours, and many papers fit more than one kind."
      controls={
        <Detail
          title={label}
          text={text}
          facts={[
            ['Example', example],
            ['Paper', paper],
            ['Reviewers ask', judged],
          ]}
        />
      }
    >
      <Choices
        options={(Object.keys(KINDS) as Kind[]).map((value) => ({ value, label: KINDS[value].label }))}
        value={kind}
        onChange={setKind}
      />
    </Figure>
  )
}
