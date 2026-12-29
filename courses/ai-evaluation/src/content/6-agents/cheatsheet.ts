import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'tasks-and-environments': 'An agent is tested in a small world, and a broken world gives a broken score.',
    'grading-outcomes-and-steps': 'Check what changed in the world, not what the agent says it did.',
    'repeated-runs-and-cost': 'Two agents with the same average can differ widely in how reliable they are.',
    'reward-hacking': 'An agent can pass the check without doing the job.',
    'time-horizons': 'A time horizon measures task size in human time, not how long an agent can work.',
  },
  formulas: [
    [
      '\\text{pass}^k = \\operatorname{avg}\\, \\tbinom{c}{k} \\big/ \\tbinom{n}{k}',
      'Chance that all $k$ runs pass, averaged over tasks with $c$ passes in $n$ runs',
    ],
    ['\\text{pass@}k = 1 - \\operatorname{avg}\\, \\tbinom{n-c}{k} \\big/ \\tbinom{n}{k}', 'Chance that at least one of $k$ runs passes'],
    ['\\frac{\\text{cost per run}}{\\text{success rate}}', 'Cost per solved task'],
    [
      '\\sigma\\big(\\beta(\\log h - \\log t)\\big)',
      'Success on a task that takes a person time $t$, for horizon $h$, steepness $\\beta$ and S-curve $\\sigma$',
    ],
  ],
  numbers: [
    ['Do-nothing agent on τ-bench airline tasks', '38%'],
    ['Agent benchmarks with flawed success checks', '7 of 10, 2025'],
    ['GPT-4o on τ-bench retail, one run', '61%'],
    ['GPT-4o on τ-bench retail, all of 8 runs', 'below 25%'],
    ['GLM-5.2 on SWE-Bench Pro after closing leaks', '78.80% to 57.32%'],
    ['Cost gap between agents of similar accuracy', 'almost 100×'],
    ['Horizon doubling time, 2025 paper', 'about 7 months'],
    ['Claude Opus 4.5 horizon, first 95% range', '1 h 49 min to 20 h 25 min'],
  ],
  rules: [
    'Run a do-nothing agent and the reference solution before you trust the tasks.',
    'Grade the outcome first, then add the few rules the agent must never break.',
    'Compute pass^k per task and then average, never from the overall score.',
    'Take solutions out of reach, because a sentence in the prompt does not stop an agent.',
    'Give every agent the same number of attempts or the same budget.',
  ],
} satisfies Cheatsheet
