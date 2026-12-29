import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'fixing-a-draft': 'A second draft helps when finding the problem is easier than avoiding it.',
    'when-a-second-look-hurts': 'Without new information, a second look breaks more right answers than it fixes.',
    'many-tries': 'More tries make a right answer likely, and only a good check can find it.',
    'searching-a-tree': 'Compare first steps early and drop the hopeless ones.',
  },
  formulas: [
    [
      'a(1-b) + (1-a)f',
      'Accuracy after a second look, from accuracy $a$, share of right answers broken $b$ and share of wrong answers fixed $f$',
    ],
  ],
  numbers: [
    ['Self-Refine, GPT-4, math', '92.9 to 93.1, almost no gain'],
    ['Self-correction, GPT-4, GSM8K', '95.5% to 89.0% after two reviews'],
    ['Coverage on SWE-bench Lite', '15.9% with 1 try, 56% with 250 tries'],
    ['Verifier on GSM8K', 'Like a model 30 times larger'],
    ['Game of 24, GPT-4', '4% with one line of reasoning, 74% with a tree'],
  ],
  rules: [
    'Give the model something to check with, not only the order to check.',
    'Report broken and fixed answers separately.',
    'Measure coverage first. It tells you whether to work on the check or on the model.',
    'Compare every method with separate tries at the same cost.',
  ],
} satisfies Cheatsheet
