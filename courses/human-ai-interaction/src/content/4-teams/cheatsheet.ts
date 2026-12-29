import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'where-the-gain-comes-from': 'A team wins when its members make different mistakes and can tell who is right.',
    'learning-to-defer': 'Pass on a case when the person is likely to do better, not only when the AI is unsure.',
    'common-ground': 'Show what you understood before you act, because an early check is cheaper than a repair.',
    'working-with-agents': 'What an agent may do alone is a design choice, separate from what it can do.',
  },
  formulas: [
    [
      '\\text{ceiling} = 1 - \\frac{\\text{shared mistakes}}{\\text{all cases}}',
      'The best accuracy when a team picks one of the two answers',
    ],
  ],
  terms: [
    ['Complementarity', 'The team does better than each member alone'],
    ['Defer', 'To pass a case on to someone else'],
    ['Common ground', 'What both sides know, and know that the other knows'],
    ['Autonomy', 'How far an agent acts without the user'],
    ['L1 to L5', 'The user is operator, collaborator, consultant, approver or observer'],
  ],
  numbers: [
    ['g = -0.23', 'Average result of a team against its better member, in 106 studies'],
    ['g = 0.46', 'The same when the person is better than the AI'],
    ['g = -0.54', 'The same when the AI is better than the person'],
  ],
  rules: [
    'Report the person, the AI and the two together.',
    'Ask what the person knows that the AI cannot know.',
    'Say why a case is passed on and what was already done.',
    'Plan together, because a plan is cheap to change.',
    'Stop at personal choices and at steps that cannot be undone.',
  ],
} satisfies Cheatsheet
