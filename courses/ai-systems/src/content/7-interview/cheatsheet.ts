import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'serve-a-70b-model': 'Size one replica, measure how fast it reads and writes, then count replicas for the traffic.',
    'design-a-coding-agent': 'Start with one agent, a few sharp tools and a test that it must make pass.',
    'debug-a-slow-training-run': 'Compute the ideal step time, measure where time goes and fix the largest waste first.',
  },
  formulas: [
    ['L = \\lambda W', 'Requests in flight, from arrival rate $\\lambda$ and time in the system $W$'],
    [
      '\\frac{W + bK}{g\\,\\beta\\,\\eta}',
      'Decode step for $W$ weight bytes and $b$ sequences of $K$ cache bytes, on $g$ GPUs that reach a share $\\eta$ of bandwidth $\\beta$',
    ],
    ['p^n', 'Chance that $n$ steps all succeed when nothing catches errors'],
    ['\\text{cost} / P(\\text{success})', 'Cost per solved task'],
    [
      't_{\\text{ideal}} = 6ND_{\\text{step}} / (G\\,\\pi)',
      'Best step time for $N$ parameters and $D$ tokens on $G$ GPUs with peak $\\pi$',
    ],
    ['\\text{MFU} = t_{\\text{ideal}} / t_{\\text{measured}}', 'Share of peak compute spent on useful work'],
  ],
  numbers: [
    ['70B weights in BF16 and FP8', '141 and 71 GB'],
    ['H100s per 70B replica in BF16', '4'],
    ['70B decode step at batch 64, 4k contexts', '24 ms'],
    ['Fleet for 20 requests/s, BF16 without cache', '44 GPUs'],
    ['Fleet with FP8 and half the input tokens cached', '20 GPUs'],
    ['50 agent steps at 98%, without and with tests', '36% and 90%'],
    ['Coding attempt, without and with caching', '$6.90 and $1.10'],
    ['Ideal step, 8B on 64 H100s, 1.05M tokens', '0.80 s'],
  ],
  rules: [
    'Ask for the requirements before you compute.',
    'Say your assumptions and units out loud.',
    'Give a number as the reason for every component you add.',
    'Profile several ranks, not only rank 0.',
    'End with operations, such as metrics, overload, failures and rollouts.',
  ],
} satisfies Cheatsheet
