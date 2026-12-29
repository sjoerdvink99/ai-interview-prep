import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'writing-your-own-data': 'A model can turn a few examples into many, if near copies are removed.',
    'the-right-difficulty': 'Tasks teach most when the learner succeeds about half of the time.',
    'playing-with-programs': 'A program gives puzzles with a perfect answer key.',
    'never-running-out': 'Searching for new things finds ways that a search for the goal misses.',
  },
  formulas: [['1 - 2\\,|p - 0.5|', 'Reward of the challenger in R-Zero, where $p$ is the share of the most common answer']],
  terms: [
    ['Deduction', 'Find the output'],
    ['Abduction', 'Find an input that explains the output'],
    ['Induction', 'Find the program'],
    ['Stepping stone', 'A result that looks useless and makes a later one possible'],
    ['Open-ended', 'New and learnable for an observer'],
  ],
  numbers: [
    ['Self-Instruct', '175 seeds became 52,000 instructions'],
    ['Correct labels in R-Zero', '79% in round 1, 63% in round 3'],
  ],
  rules: [
    'Read a sample of the data that a model makes.',
    'Check that a hard task also makes sense.',
    'Look for tasks that a computer can check.',
    'Keep varied results, even if they do not help yet.',
  ],
} satisfies Cheatsheet
