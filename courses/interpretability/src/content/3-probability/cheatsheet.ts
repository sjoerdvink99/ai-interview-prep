import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'random-variables': 'The expectation is the balance point of a distribution, and variance is its spread.',
    gaussian: 'A center and a width describe the whole bell curve.',
    bayes: 'When something is rare, most of the alarms are false alarms.',
    'entropy-and-kl': 'The training loss is the surprise of the model at the correct answer.',
  },
  formulas: [
    ['\\mathbb{E}[X] = \\sum_x x\\,P(X = x)', 'Expectation, the long-run average of $X$'],
    [
      '\\mathrm{Var}(X) = \\mathbb{E}[(X - \\mu)^2]',
      'Variance around the mean $\\mu$, with standard deviation $\\sigma = \\sqrt{\\mathrm{Var}(X)}$',
    ],
    ['P(A \\mid B) = \\frac{P(B \\mid A)\\,P(A)}{P(B)}', "Bayes' rule, which flips the condition"],
    ['H(p) = -\\sum_x p(x) \\log_2 p(x)', 'Entropy, the average surprise in bits'],
    ['H(p,q) = -\\sum_x p(x) \\log_2 q(x)', 'Cross-entropy, the surprise when you believe $q$ and the truth is $p$'],
    ['D_{\\mathrm{KL}}(p\\,\\|\\,q) = H(p,q) - H(p)', 'KL divergence, the extra surprise from using $q$ instead of $p$'],
    ['\\mathcal{L} = -\\log q(y)', 'Cross-entropy loss when the correct answer is $y$'],
  ],
  numbers: [
    ['Gaussian samples within 1σ, 2σ and 3σ', '68%, 95% and 99.7%'],
    ['Peak density of the standard normal', '0.399'],
    ['Surprise of a fair coin flip', '1 bit'],
    ['Entropy of a coin with 90% heads', '0.47 bits'],
    ['Loss at probability 0.5 and 0.01', '1 and 6.6 bits'],
    ['10% sick, 90% caught, 10% false alarms', '50% of positives are real'],
  ],
  rules: [
    'A density can be larger than 1, because probabilities are areas under the curve.',
    'Never mix up the chance of A given B with the chance of B given A.',
    'KL is not symmetric, so the order of the two distributions matters.',
    'Report the KL on unrelated inputs to measure the side effects of steering.',
  ],
} satisfies Cheatsheet
