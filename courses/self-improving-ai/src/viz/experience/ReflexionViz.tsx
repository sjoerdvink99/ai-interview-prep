import { Pages } from '../Pages'

const STEPS = [
  {
    title: 'Try',
    text: 'The agent writes code for a task. The task asks for the second largest number in a list.',
    label: 'Attempt 1',
    body: 'def second(xs):\n    return sorted(xs)[-2]',
  },
  {
    title: 'Test',
    text: 'The tests run the code. This feedback comes from outside the model.',
    label: 'Test result',
    body: 'second([3, 1, 2])  gives 2  pass\nsecond([5, 5, 4])  gives 5  fail, expected 4',
  },
  {
    title: 'Reflect',
    text: 'The agent reads the attempt and the result, and writes down what went wrong.',
    label: 'Note to self',
    body: 'I counted the largest number twice when it appears twice. Remove doubles before sorting.',
  },
  {
    title: 'Remember',
    text: 'The note goes into memory. The weights of the model stay the same.',
    label: 'Memory',
    body: '1. Remove doubles before sorting.',
  },
  {
    title: 'Try again',
    text: 'The next attempt starts with the note in the prompt.',
    label: 'Attempt 2',
    body: 'def second(xs):\n    return sorted(set(xs))[-2]\n\nAll tests pass.',
  },
]

export function ReflexionViz() {
  return <Pages steps={STEPS} caption="An invented example of Reflexion on a small programming task." />
}
