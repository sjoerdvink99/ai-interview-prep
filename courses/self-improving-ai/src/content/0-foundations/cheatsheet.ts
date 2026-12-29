import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'the-loop': 'Propose a change, test it, keep what helps and repeat.',
    'old-ideas': 'The dream is from 1950, and it became practical when tests replaced proofs.',
    'the-signal': 'The test must be right more often than the ideas are wrong.',
    'search-and-learn': 'Search finds something better, and learning makes it permanent.',
  },
  formulas: [['q > 1 - p', 'A loop improves when the accuracy $q$ of the test is above the share of bad ideas, $1 - p$']],
  terms: [
    ['Harness', 'All the code and text around a model'],
    ['Verifier', 'Anything that says if a result is good'],
    ['Recursive', 'The system improves the part that makes the improvements'],
    ['Gödel machine', 'Rewrites itself only after a proof that it helps'],
    ['Expert iteration', 'Search finds better actions, and a fast policy learns to copy them'],
  ],
  rules: [
    'Look for the test before you believe a claim about self-improvement.',
    'Fix a weak test before you improve the ideas.',
    'Start where a strong check exists, such as math or code.',
    'Ask of every paper what changes, who proposes, what tests and what is kept.',
  ],
} satisfies Cheatsheet
