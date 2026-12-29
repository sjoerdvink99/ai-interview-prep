import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'evolving-programs': 'A model proposes programs, and a strict evaluator keeps the good ones.',
    'improving-the-improver': 'An improver can work on its own code, up to the ceiling set by the model.',
    'agents-that-rewrite-themselves': 'Keep all versions, because a weak one may start the best branch.',
    'improving-how-you-improve': 'Let the system edit how it chooses changes, and keep one test out of its reach.',
    'automated-research': 'Programs can run the research process. Choosing and judging are the weak points.',
  },
  terms: [
    ['Evaluator', 'A program that scores a candidate automatically'],
    ['Archive', 'All earlier versions, any of which may become a parent'],
    ['Clade', 'An agent and all its descendants'],
    ['Hyperagent', 'A program that can edit its task part and its improving part'],
  ],
  numbers: [
    ['AlphaEvolve', '48 multiplications for 4 × 4 complex matrices, 49 before'],
    ['STOP, code outside the sandbox', '0.42% of 10,000 versions, 0.46% with a warning'],
    ['Darwin Gödel Machine on SWE-bench', '20% to 50% in 80 rounds'],
    ['AIDE²', 'Seven improvements in 8 days'],
  ],
  rules: [
    'Use this method only where a computer can score every candidate.',
    'Run code that a model writes in a closed environment.',
    'Judge a parent by its descendants.',
    'Compare improvers from the same start with the same budget.',
    'Never let the system change its final test.',
  ],
} satisfies Cheatsheet
