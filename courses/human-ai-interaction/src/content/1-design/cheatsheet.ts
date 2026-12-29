import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'why-ai-is-hard-to-design': 'You do not know what the system can do, and you cannot see everything it might say.',
    guidelines: 'Design for the start, for use, for mistakes and for change over time.',
    'mental-models': 'People work well with an AI when they can predict its mistakes.',
    'which-errors-hurt': 'Equal accuracy can hide opposite errors, so weigh what each kind costs.',
    'learning-from-people': 'A fast loop of showing, looking and correcting teaches both the model and the person.',
  },
  terms: [
    ['Capability uncertainty', 'Not knowing in advance what the system can do'],
    ['Output complexity', 'How many different outputs the system can give'],
    ['Error boundary', 'The line between cases the AI gets right and wrong'],
    ['False alarm', 'The system says yes and the answer is no'],
    ['Miss', 'The system says no and the answer is yes'],
    ['Interactive machine learning', 'Training a model in small steps with visible effects'],
  ],
  numbers: [
    ['18', 'Guidelines, with 2 for the start, 4 during use, 5 for errors and 7 over time'],
    ['4 levels', 'From fixed and simple to learning and open, by Yang et al.'],
  ],
  rules: [
    'Pick a use where being right most of the time is enough.',
    'Draw the wrong answer and the empty answer, not only the good one.',
    'Look at where a model fails, not only how often.',
    'Set the threshold by the cost of each error.',
    'Show people what the system learned from them.',
  ],
} satisfies Cheatsheet
