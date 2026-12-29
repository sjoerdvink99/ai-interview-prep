import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'reliability-engineering': 'Assume every call can fail, so make retries safe and save progress.',
    'evaluating-agents': 'Check the result on real tasks, compare with one agent, and remove members one by one.',
    'cost-control': 'Every step sends the whole context again, so cost grows with the square of run length.',
    'prompt-injection-and-sandboxing': 'Anything an agent reads can give it orders, so limit what a fooled agent can do.',
  },
  formulas: [
    ['\\mathrm{rand}(0,\\ \\min(c,\\ b \\cdot 2^k))', 'Wait before retry $k$, with base delay $b$ and cap $c$'],
    ['p^n', 'Chance that $n$ independent attempts all fail'],
    ['\\text{cost} / \\text{solved}', 'Cost per solved task, with all money spent and the number of tasks that passed'],
    ['SP + g\\,S(S-1)/2', 'Input tokens over $S$ steps, with prefix $P$ and $g$ new tokens per step'],
    ['1 - q^a', 'Chance that one of $a$ attacks passes a detector with catch rate $q$'],
  ],
  numbers: [
    ['50 calls at 99.5% each', '78% all succeed'],
    ['3 attempts that each fail 5%', '0.0125% all fail'],
    ['First test set', '20 to 50 real tasks'],
    ['Price of cached input, December 2026', '2.5% to 10% of normal input'],
    ['40-step example, without and with caching', '$8.22 and $2.06'],
    ['100 attacks on a 99% detector', '63% chance one passes'],
  ],
  rules: [
    'Retry only errors that can go away, with backoff, jitter and a limit.',
    'Give every action with side effects an idempotency key.',
    'Keep the start of the prompt fixed and append new content at the end.',
    'Track cost per solved task, not per run.',
    'Never combine untrusted content, private data and outside communication.',
  ],
} satisfies Cheatsheet
