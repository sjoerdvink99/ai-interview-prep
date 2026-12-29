import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'the-agent-loop': 'The model proposes an action, your code runs it, and the result goes back into the context.',
    'tool-use': 'A tool call is text in a schema you defined, which your code checks and runs.',
    'context-engineering': 'Give the model the smallest set of useful tokens that lets it take the next step.',
    retrieval: 'Retrieval picks the few passages worth reading, and a missed passage cannot be used.',
    'planning-and-reflection': 'Checking and retrying helps only as much as the check is reliable.',
    'compounding-errors': 'Small error rates per step multiply over a long run.',
  },
  formulas: [
    ['c_{t+1} = c_t + o_t + r_t', 'Context after a turn, with output $o$ and tool results $r$'],
    [
      't_{\\max} = \\lfloor (W - c_0)/\\Delta \\rfloor',
      'Turns that fit in window $W$, with fixed part $c_0$ and $\\Delta$ new tokens per turn',
    ],
    ['\\frac{|\\text{relevant} \\cap \\text{top-}k|}{|\\text{relevant}|}', 'Recall at $k$, the share of relevant passages that were found'],
    ['\\frac{pa}{pa + (1-p)f}', 'Success ceiling of retrying, when a check accepts right answers at rate $a$ and wrong ones at rate $f$'],
    ['p^{\\,n}', 'Chance that $n$ steps all succeed'],
    ['q = p + (1-p)\\,d\\,p', 'Step success with one retry, when a check catches failures at rate $d$'],
    ['\\text{pass@}k = 1-(1-s)^k', 'Chance that at least one of $k$ runs succeeds'],
    ['\\text{pass}^k = s^k', 'Chance that all $k$ runs succeed'],
  ],
  numbers: [
    ['50 calls that are each 98% valid', '36% all valid'],
    ['30 steps at 98% each', '55% success'],
    ['Same run, with 80% of failures caught and retried', '88% success'],
    ['Needed per step for 90% over 50 steps', '99.8%'],
    ['pass@5 and pass^5 at 55% per run', '98% and 5%'],
    ['Typical chunk', '200 to 1,000 tokens'],
    ['Shortlist for reranking', '50 to 100 chunks'],
    ['Index of 1M chunks, 1,024 dimensions, FP32', '4.1 GB'],
  ],
  rules: [
    'Use a fixed workflow when you can write the steps down.',
    'Set budgets for steps, tokens and time in your own code.',
    'Valid syntax does not mean correct arguments, so check the values.',
    'Combine keyword and embedding search, then rerank.',
    'Prefer tests and other outside checks over self-critique.',
  ],
} satisfies Cheatsheet
