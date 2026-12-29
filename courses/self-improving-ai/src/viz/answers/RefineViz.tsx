import { Pages } from '../Pages'

const STEPS = [
  {
    title: 'Write',
    text: 'The model writes a first draft.',
    label: 'Draft 1',
    body: 'Subject: Meeting\n\nHi, I wanted to reach out about the meeting. It might be good to maybe move it at some point.',
  },
  {
    title: 'Criticize',
    text: 'The same model reads the draft and writes feedback. Good feedback points at a place and says what to do.',
    label: 'Feedback 1',
    body: '1. The subject does not say what you want.\n2. No new time is proposed.\n3. "Might" and "maybe" make the request unclear.',
  },
  {
    title: 'Rewrite',
    text: 'The model gets the draft and the feedback and writes a new version.',
    label: 'Draft 2',
    body: 'Subject: Move our meeting to Thursday?\n\nHi, can we move our meeting to Thursday at 10?',
  },
  {
    title: 'Criticize again',
    text: 'A second round finds something smaller.',
    label: 'Feedback 2',
    body: '1. The reader does not know which meeting you mean.',
  },
  {
    title: 'Stop',
    text: 'The loop ends when the feedback finds nothing, or after a fixed number of rounds.',
    label: 'Draft 3',
    body: 'Subject: Move our budget meeting to Thursday?\n\nHi, can we move the budget meeting of Tuesday to Thursday at 10?',
  },
]

export function RefineViz() {
  return <Pages steps={STEPS} caption="An invented example of Self-Refine. One model plays all three roles." />
}
