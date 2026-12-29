import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'error-bars': 'A score depends on which questions you asked, and an error bar shows how much.',
    'grouped-questions': 'Ten questions about one text are not ten separate pieces of evidence.',
    'comparing-two-models': 'Comparing question by question removes the luck that two models share.',
    'how-many-questions': 'Finding a gap half as large takes four times as many questions.',
    reliability: 'A reliable test ranks the models the same way with other questions.',
    'generalizability-theory': 'Noise has several sources, so spend your budget on the largest one.',
  },
  formulas: [
    ['\\text{SE} = \\sqrt{p(1-p)/n}', 'Standard error of a score $p$ on $n$ questions'],
    ['p \\pm 1.96 \\times \\text{SE}', '95% interval'],
    ['\\text{SE} \\times \\sqrt{1 + (m-1)\\rho}', 'Standard error for groups of $m$ questions, with similarity $\\rho$ inside a group'],
    [
      '\\sqrt{\\text{SE}_A^2 + \\text{SE}_B^2 - 2r\\,\\text{SE}_A\\text{SE}_B}',
      'Paired standard error of a gap, with correlation $r$ between the models',
    ],
    [
      'n = \\frac{(1.96 + 0.84)^2\\, V}{\\delta^2}',
      'Questions needed to find gap $\\delta$ with 80% power, with variance $V$ of the difference per question',
    ],
    ['\\rho_K = \\frac{K\\rho}{1 + (K-1)\\rho}', 'Reliability of a test made $K$ times longer, starting from $\\rho$'],
    ['\\text{SEM} = \\sigma_X\\sqrt{1 - \\rho}', 'Error of one score in points, with spread $\\sigma_X$ and reliability $\\rho$'],
    [
      '\\frac{\\sigma^2_{pi}}{n_i} + \\frac{\\sigma^2_{pr}}{n_r} + \\frac{\\sigma^2_{pir,e}}{n_i n_r}',
      'Noise with $n_i$ questions and $n_r$ graders, from model-question, model-grader and leftover variance',
    ],
  ],
  numbers: [
    ['Margin at 80% on 100 questions', '7.8 points'],
    ['Margin at 80% on 1,600 questions', '2.0 points'],
    ['Simple and clustered error on DROP', '0.44 and 1.34 points'],
    ['Questions for a 3-point gap, variance 1/9', '969'],
    ['Benchmarks that report any uncertainty', '16% of 445'],
  ],
  rules: [
    'Report the number of questions and the standard error next to every score.',
    'Save the result of every single question so that you can compute paired errors.',
    'Prefer many sources with a few questions each.',
    'Say "we could not tell" when a result is not significant, not "equally good".',
    'Fix the number of questions before you run the test.',
  ],
} satisfies Cheatsheet
