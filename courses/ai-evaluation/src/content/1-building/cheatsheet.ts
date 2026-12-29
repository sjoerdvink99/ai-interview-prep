import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'defining-the-skill': 'The definition of the skill decides which questions belong in the test.',
    'writing-and-sampling-items': 'More questions reduce noise, but only better sampling prevents bias.',
    'choosing-a-metric': 'Two metrics can tell opposite stories about the same answers.',
    'prompts-and-settings': 'Changing only the layout of a prompt can flip the ranking of two models.',
    'human-baselines': 'Better than humans means nothing until you know which humans and what conditions.',
  },
  formulas: [
    ['p^{k}', 'Chance that all $k$ parts of an answer are right, when each is right with chance $p$'],
    ['\\frac{\\text{right flags}}{\\text{all flags}}', 'Precision, the share of flagged cases that were right'],
    ['\\frac{\\text{right flags}}{\\text{cases to flag}}', 'Recall, the share of cases to flag that were found'],
    ['\\sum_g w_g\\, s_g', 'Corrected score for groups with real share $w_g$ and score $s_g$'],
  ],
  terms: [
    ['Population', 'All the cases you want to say something about'],
    ['Convenience sampling', 'Taking the cases that are easy to get'],
    ['Stratified sampling', 'Fixing how many cases you take from each group'],
    ['Answer extraction', 'Finding the final answer inside a longer reply'],
    ['Chance level', 'The score you get by guessing'],
  ],
  numbers: [
    ['Benchmarks that define what they measure', '78% of 445'],
    ['Benchmarks with some convenience sampling', '39% of 445'],
    ['Benchmarks that use exact match', '81% of 445'],
    ['Benchmarks with a human comparison', '32% of 445'],
    ['BIG-Bench jumps under two strict metrics', 'more than 92%'],
  ],
  rules: [
    'Report a score for each part of the skill next to the total.',
    'Choose the main metric before you run the test.',
    'Do not rely on accuracy when one kind of case is rare.',
    'Test three to five prompt wordings and give every method the same tuning effort.',
    'Add simple baselines such as guessing and always giving the same answer.',
  ],
} satisfies Cheatsheet
