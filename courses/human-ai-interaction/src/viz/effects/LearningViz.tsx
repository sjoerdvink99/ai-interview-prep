import { useState } from 'react'
import { Detail } from '@core/viz/Choices'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const TUTORS = {
  base: {
    label: 'Plain chatbot',
    practice: 48,
    exam: -17,
    title: 'It gives the answer',
    text: 'Students could ask for the solution, and often did.',
  },
  tutor: {
    label: 'Tutor version',
    practice: 127,
    exam: 0,
    title: 'It gives hints',
    text: 'Teachers had written hints and common mistakes into the prompt. It was told not to give the answer away.',
  },
} as const
type Tutor = keyof typeof TUTORS

export function LearningViz() {
  const [tutor, setTutor] = useState<Tutor>('base')
  const [exam, setExam] = useState(false)
  const { practice, exam: result, title, text } = TUTORS[tutor]
  return (
    <Figure
      caption="Change in grades compared with students who had only their books and notes. Data from Bastani et al. (2025), with almost 1,000 students. The tutor's exam result did not differ clearly from zero."
      controls={
        <>
          <Segmented
            options={(Object.keys(TUTORS) as Tutor[]).map((value) => ({ value, label: TUTORS[value].label }))}
            value={tutor}
            onChange={setTutor}
          />
          <Detail title={title} text={text} />
          <Divider />
          <button className="button" onClick={() => setExam(!exam)}>
            {exam ? 'Hide the exam' : 'Now take the AI away'}
          </button>
          <Readout label="practice with AI" value={`+${practice}%`} color={C.aqua} />
          <Readout label="exam without AI" value={exam ? `${result}%` : '?'} color={result < 0 ? C.rose : C.muted} />
        </>
      }
    >
      <Bars
        values={[practice, exam ? result : 0]}
        labels={['practice', 'exam']}
        domain={[-40, 135]}
        digits={0}
        width={340}
        height={290}
        color={(i) => (i === 0 ? C.aqua : C.rose)}
      />
    </Figure>
  )
}
