import { useState } from 'react'
import { ControlLabel, Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Resource = 'people' | 'models' | 'data'

const PROBLEMS: { name: string; needs: Resource[]; question: string; hard: string; start: string }[] = [
  {
    name: 'From benchmark to benefit',
    needs: ['people'],
    question: 'Which test scores predict whether people do better work?',
    hard: 'A person can fail to benefit from a model that is right.',
    start: 'Give people one of several models at random. Check which benchmark ranks the models the way the human results do.',
  },
  {
    name: 'Measuring reliance',
    needs: ['people', 'data'],
    question: 'Can one short test tell how well a person judges when to trust an AI?',
    hard: 'Reliance depends on the person, the model and the task at the same time.',
    start: 'Mix right and wrong AI answers. Fit a model with one ability for spotting mistakes and test whether it holds on a new task.',
  },
  {
    name: 'Simulated users',
    needs: ['people', 'models'],
    question: 'When can a model play the user in an evaluation?',
    hard: 'Simulated users may explain their problem more clearly than real ones.',
    start: 'Run one task with real and simulated users. Compare the mistakes they make, not only the final score.',
  },
  {
    name: 'Tests a model can detect',
    needs: ['models'],
    question: 'How do you measure behavior when the model may know it is a test?',
    hard: 'You cannot see how it behaves when it thinks nobody is looking.',
    start: 'Write the same task in a test-like and a natural form. Measure whether behavior changes along with detection.',
  },
  {
    name: 'A language for claims',
    needs: ['data'],
    question: 'Can we write evaluation claims so precisely that a program can check them?',
    hard: 'Papers describe skills in loose words that readers interpret in different ways.',
    start: 'Define a small grammar for system, task, condition and comparison. Encode 30 published claims and see what is missing.',
  },
  {
    name: 'Predicting new tasks',
    needs: ['models', 'data'],
    question: 'Can results on known tasks predict success on a new one?',
    hard: 'Two tasks that look alike to people can differ greatly for a model.',
    start: 'Hide some tasks from a public results table. Predict them from the rest and compare with a guess based on the average.',
  },
]

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'people', label: 'Participants' },
  { value: 'models', label: 'Model access' },
  { value: 'data', label: 'Public data' },
] as const

type Filter = (typeof FILTERS)[number]['value']

export function ProblemsViz() {
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState(PROBLEMS[0].name)
  const visible = PROBLEMS.filter((problem) => filter === 'all' || problem.needs.includes(filter))
  const current = visible.find((problem) => problem.name === selected) ?? visible[0]
  return (
    <Figure
      caption="Six open problems, chosen for someone who studies people and AI. The first experiments are suggestions for a small pilot."
      controls={
        <>
          <ControlLabel>What can you work with?</ControlLabel>
          <Segmented options={[...FILTERS]} value={filter} onChange={setFilter} />
          <ControlLabel>Problem</ControlLabel>
          <div className="chip-row">
            {visible.map((problem) => (
              <button key={problem.name} className="chip" aria-pressed={problem === current} onClick={() => setSelected(problem.name)}>
                {problem.name}
              </button>
            ))}
          </div>
        </>
      }
    >
      <div className="figure-stack">
        <h3 style={{ color: C.blue }}>{current.name}</h3>
        <p className="claim-text">
          <strong>Question</strong>
          {current.question}
        </p>
        <p className="claim-text">
          <strong>Why it is hard</strong>
          {current.hard}
        </p>
        <p className="claim-text">
          <strong>A first experiment</strong>
          {current.start}
        </p>
      </div>
    </Figure>
  )
}
