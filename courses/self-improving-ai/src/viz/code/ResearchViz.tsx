import { Flow } from '@core/viz/Flow'
import { C } from '@core/viz/Plane'

const NODES = [
  { name: 'Idea', detail: 'The system proposes a question and searches papers to check that it is new.', color: C.blue },
  {
    name: 'Code',
    detail: 'It writes the experiment. The first version started from a template made by people. The second one did not need it.',
    color: C.blue,
  },
  { name: 'Experiment', detail: 'It runs the code, reads the errors, fixes them and plans the next run.', color: C.orange },
  { name: 'Paper', detail: 'It makes the plots and writes the text.', color: C.violet },
  {
    name: 'Review',
    detail: 'A model scores the paper like a reviewer. This is the weakest link, because a model judges the work of a model.',
    color: C.rose,
  },
]

export function ResearchViz() {
  return <Flow nodes={NODES} caption="The steps of The AI Scientist. The review can feed the next round of ideas." />
}
