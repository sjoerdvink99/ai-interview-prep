import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'the-explosion-argument': 'If AI does AI research, progress speeds up when $r$ is above 1 and fades below it.',
    'what-slows-it-down': 'The part that does not get faster sets the limit.',
    'measuring-ai-research': 'Agents do longer tasks each year, and judgment is their weak spot.',
    'keeping-control': 'Combine controls that fail in different ways, and keep them out of reach.',
    'open-questions': 'Loops work where the test is good. Compounding has not been shown.',
  },
  formulas: [
    ['2^{\\frac{1-r}{r}}', 'Length of the next doubling compared with the last, where $r$ is the return to research'],
    ['\\frac{1}{(1-p) + \\frac{p}{s}}', 'Speedup of the whole when a share $p$ gets $s$ times faster'],
    ['\\frac{1}{1-p}', 'Highest possible speedup when a share $p$ gets faster'],
  ],
  terms: [
    ['Time horizon', 'Length of the tasks that an AI finishes half of the time'],
    ['Alignment faking', 'Behaving as wished during training to avoid being changed'],
    ['Handoff', 'Passing research decisions to agents step by step'],
    ['Compounding', 'Gains that make later gains larger'],
  ],
  numbers: [
    ['Estimates of r', '1.2 to 1.9 in three areas, with wide uncertainty'],
    ['Doubling of the time horizon', 'About 7 months in 2025, about 3.6 months in an update of November 2026'],
    ['Speed of progress in one company', 'About 2 times, against 12 times by self-report'],
  ],
  rules: [
    'Ask what share of the work a tool speeds up.',
    'Trust measurements more than self-reports.',
    'Limit changes to the number that people can read.',
    'Match every claim with the test it needs.',
  ],
} satisfies Cheatsheet
