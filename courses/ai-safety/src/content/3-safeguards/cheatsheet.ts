import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'safeguards-and-control': 'Stacked safeguards help a lot only if they fail for different reasons.',
    'securing-model-weights': 'Whoever steals the weights can remove every other safeguard.',
    'open-weights': 'The useful question is how much a release adds to what is already possible.',
  },
  formulas: [
    ['\\prod_i (1-c_i)', 'Share of attempts that pass independent layers with catch rates $c_i$'],
    ['\\min_i (1-c_i)', 'Share that passes when the layers are fully correlated'],
    ['(1-\\rho)\\prod_i (1-c_i) + \\rho \\min_i (1-c_i)', 'Share that passes when a fraction $\\rho$ of attempts is correlated'],
    ['1 - (1-q)^n', 'Chance that at least one of $n$ insiders is compromised, at yearly risk $q$ each'],
  ],
  terms: [
    ['AI control', 'Getting safe work from a model that might be working against you'],
    ['Trusted monitoring', 'A weaker trusted model scores each action, and people audit the most suspicious'],
    ['SL1 to SL5', 'RAND security levels, from amateur attackers to the top operations of leading states'],
    ['Confidential computing', 'Hardware that keeps data encrypted and isolated while it is processed'],
    ['Marginal risk', 'Extra risk a release adds to what existing tools and models already allow'],
    ['Staged release', 'Releasing in steps to learn about misuse before full release'],
  ],
  numbers: [
    ['Layers of 90, 70, 70 and 50%, if independent', '0.45% pass'],
    ['Same layers, 30% correlated and fully correlated', '3.3% and 10% pass'],
    ['Weights of a trillion parameters at 16 bits', '2 TB'],
    ['Attack vectors in RAND’s 2024 report', '38'],
    ['Insider risk with 200 people at 0.1% each', '18% per year'],
    ['Removing Llama 2-Chat’s refusals, 2023', 'under $200'],
    ['Lag of open models, Epoch AI 2024', 'roughly a year on standard benchmarks'],
    ['Lag of open models, Epoch AI May 2026', 'about 4 months on a broader index'],
  ],
  rules: [
    'Mix different kinds of layers, such as a classifier, account monitoring and access control.',
    'Save human review for the few actions that are both risky and flagged.',
    'Security is set by the least protected copy of the weights.',
    'Test an open release with worst-case fine-tuning, because it cannot be undone.',
    'EU open-source exemptions do not cover models with systemic risk.',
  ],
} satisfies Cheatsheet
