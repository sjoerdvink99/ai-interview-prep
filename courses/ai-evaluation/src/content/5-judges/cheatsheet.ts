import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'human-raters': 'Raters can agree by luck, so measure the agreement beyond luck.',
    'llm-judges': 'A model can grade cheaply, but it has habits that have nothing to do with quality.',
    'correcting-a-judge': 'If you know how often a judge is wrong, you can correct its score.',
    'how-leaderboards-mislead': 'A rank depends on luck, on the choice of tasks and on who gets more tries.',
  },
  formulas: [
    ['\\kappa = \\frac{p_o - p_e}{1 - p_e}', "Cohen's kappa, from observed agreement $p_o$ and agreement by luck $p_e$"],
    [
      '\\alpha = 1 - \\frac{D_o}{D_e}',
      "Krippendorff's alpha, from observed disagreement $D_o$ and disagreement $D_e$ after shuffling the labels",
    ],
    [
      'p = q_1\\theta + (1 - q_0)(1 - \\theta)',
      'Share the judge passes, for true score $\\theta$, sensitivity $q_1$ and specificity $q_0$',
    ],
    ['\\hat\\theta = \\frac{\\hat p + \\hat q_0 - 1}{\\hat q_0 + \\hat q_1 - 1}', 'Corrected score, from the measured values'],
  ],
  terms: [
    ['Sensitivity', 'The share of right answers that the judge passes'],
    ['Specificity', 'The share of wrong answers that the judge fails'],
    ['Position bias', 'Preferring an answer because of where it is shown'],
    ['Verbosity bias', 'Preferring an answer because it is longer'],
    ['Selection effect', 'The best of many noisy results looks better than it is'],
  ],
  numbers: [
    ['Two people agree on the better answer, 2023', '81%, ties left out'],
    ['GPT-4 agrees with people, 2023', '85%, ties left out'],
    ['GPT-4 keeps its verdict after a swap, 2023', '65%'],
    ['Benchmarks that use an LLM judge', '17% of 445'],
    ['Private Meta versions before Llama 4', '27'],
  ],
  rules: [
    'Measure agreement on ratings that people made alone, before any discussion.',
    'Show the judge both orders and count a win only if the verdict stays the same.',
    'Use code instead of a judge when code can check the answer.',
    'Draw the calibration set at random from the answers you want to score.',
    'Say how many versions you tried, and pick the best one on separate questions.',
  ],
} satisfies Cheatsheet
