import { Pages } from '../Pages'

const STEPS = [
  {
    title: 'Read',
    text: 'The model gets a text that it has never seen.',
    label: 'New text',
    body: 'The Alder bridge opened in 1931. It replaced a ferry that had crossed the river for 80 years.',
  },
  {
    title: 'Write a self-edit',
    text: 'The model writes its own training data. It restates the facts in a form that is easy to learn.',
    label: 'Self-edit',
    body: 'The Alder bridge opened in 1931.\nBefore 1931, people crossed by ferry.\nThe ferry started around 1851.',
  },
  {
    title: 'Train',
    text: 'A short training run on the self-edit changes the weights.',
    label: 'Weights',
    body: 'weights  →  slightly different weights',
  },
  {
    title: 'Test without the text',
    text: 'The text is taken away. The model must answer from its weights.',
    label: 'Question',
    body: 'How did people cross before the bridge?\n\nBy ferry.',
  },
  {
    title: 'Reward the self-edit',
    text: 'If the test goes well, the model learns to write more self-edits of this kind.',
    label: 'Reward',
    body: 'good answer  →  write such notes more often',
  },
]

export function SelfEditViz() {
  return <Pages steps={STEPS} caption="The loop of SEAL with an invented text." />
}
