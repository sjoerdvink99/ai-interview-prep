import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'reward-hacking': 'Push hard on a measure, and it rises while the real quality falls.',
    'model-collapse': 'Learning only from copies loses the rare things first.',
    forgetting: 'Updates can damage old skills and safe habits, also without training.',
    'is-the-gain-real': 'The best of many versions looks better than it is.',
  },
  formulas: [['(1 - p)^n', 'Chance that something with share $p$ is missing from a sample of size $n$']],
  terms: [
    ['Proxy', 'What you measure in place of what you want'],
    ['Tail', 'The rare cases in a set of data'],
    ['Misevolution', 'An agent develops in a harmful direction on its own'],
    ['Gate', 'A rule that an update must meet before it is kept'],
  ],
  numbers: [
    ['Refusals after learning from memory', '99.4% to 54.4%'],
    ['100 equal versions on 50 tasks', 'The best one scores 68% instead of 50%'],
    ['Studies with two or more full runs', '22% of 90'],
  ],
  rules: [
    'Keep one measure hidden, and read the best results yourself.',
    'Do not train a model against its own monitor.',
    'Keep the original data, and measure variety.',
    'Run old tests after each update, including tests of behavior.',
    'Test the chosen version once on fresh tasks.',
  ],
} satisfies Cheatsheet
