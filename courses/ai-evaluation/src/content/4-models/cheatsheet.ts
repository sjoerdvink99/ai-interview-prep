import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'the-response-matrix': 'The table of single answers shows patterns that the average hides.',
    'the-rasch-model': 'The chance of a right answer depends only on ability minus difficulty.',
    'two-and-three-parameter-models': 'Questions also differ in how sharply they separate models and how guessable they are.',
    'fitting-the-models': 'Fitting picks the abilities and difficulties that make the real answers most likely.',
    'factor-models': 'When a test needs several skills, each model needs several abilities.',
    'bradley-terry-and-elo': 'Replace the question with an opponent and the Rasch model ranks models from votes.',
    'adaptive-testing': 'A question teaches you most when you cannot predict the answer.',
    'unfair-items': 'A question is unfair when equally able models have different chances on it.',
    'predicting-results': 'Predicting new cases requires features that you can see in advance.',
  },
  formulas: [
    ['P = \\sigma(\\theta_i - \\beta_j)', 'Rasch, for ability $\\theta_i$, difficulty $\\beta_j$ and S-curve $\\sigma$'],
    ['P = \\sigma\\big(a_j(\\theta_i - \\beta_j)\\big)', '2PL, where discrimination $a_j$ makes the curve steeper'],
    ['P = c_j + (1 - c_j)\\,\\sigma(\\dots)', '3PL, the 2PL curve with guessing level $c_j$'],
    ['P = \\sigma(U_i^\\top V_j + Z_j)', 'Factor model with abilities $U_i$, loadings $V_j$ and easiness $Z_j$'],
    ['P(i \\text{ beats } j) = \\sigma(\\theta_i - \\theta_j)', 'Bradley-Terry, for strengths $\\theta_i$ and $\\theta_j$'],
    ['I = P(1 - P)', 'Information from one Rasch question'],
    ['SE = 1/\\sqrt{\\textstyle\\sum_j I_j}', 'Standard error of an ability after all questions asked'],
    [
      '\\alpha = \\frac{\\sum_k A_k D_k / N_k}{\\sum_k B_k C_k / N_k}',
      'Odds ratio over layers of $N_k$ models, with $A_k$ right and $B_k$ wrong in group one, $C_k$ and $D_k$ in group two',
    ],
  ],
  numbers: [
    ['Rasch chance at ability gap 0, 1, 2 and 3', '50, 73, 88 and 95%'],
    ['Win chance at Elo gap 100, 200 and 400', '64, 76 and 91%'],
    ['Information at a 50% and a 95% chance', '0.25 and 0.05'],
    ['Rasch questions for a standard error of 0.3', '45 at the right level'],
    ['tinyBenchmarks, 100 of 14,000 MMLU questions', 'average error under 2%'],
  ],
  rules: [
    'Publish the response matrix, because the average can never be turned back into it.',
    'Check that the model fits your data before you report abilities.',
    'Read the questions with the lowest discrimination first, because the answer key may be wrong.',
    'Compare estimated abilities, not raw scores, after an adaptive test.',
    'Hold out whole rows or columns when you test predictions for new models or questions.',
  ],
} satisfies Cheatsheet
