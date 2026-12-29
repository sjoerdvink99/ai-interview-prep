import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'dangerous-capability-evals': 'A failed task shows only that the model did not do it this time.',
    'interpretability-and-monitoring': 'Looking inside a model gives evidence and warnings, not proof that it is safe.',
    'reading-a-system-card': 'A system card is the developer’s own report, and nobody audits it.',
  },
  formulas: [
    ['h(t) = h_0 \\cdot 2^{t/d}', 'Time horizon after time $t$, from starting horizon $h_0$ and doubling time $d$'],
    ['t^{*} = d\\,\\log_2 (h^{*}/h_0)', 'Time until the horizon reaches $h^{*}$'],
    ['\\mathbf{w}^\\top \\mathbf{h}', 'Score of a linear probe with direction $\\mathbf{w}$ on activations $\\mathbf{h}$'],
  ],
  terms: [
    ['Elicitation', 'Effort to draw out full capability with prompts, tools, attempts and fine-tuning'],
    ['Uplift trial', 'Randomized study of people with model access against people with only the internet'],
    ['Time horizon', 'Task length, in skilled human working time, that a model completes half the time'],
    ['Linear probe', 'A learned direction in the activations that flags a concept'],
    ['Sparse autoencoder', 'A network that rewrites activations as a few features, many of them readable'],
    ['Chain-of-thought monitoring', 'Reading a model’s written reasoning to catch bad intent'],
    ['Snapshot', 'A saved version of a model, which may differ from the one released'],
  ],
  numbers: [
    ['Horizon doubling time, METR 2025', 'about 7 months'],
    ['Horizon doubling time, METR Nov 2026', 'about 3.6 months (95% interval 2 to 5)'],
    ['From 30 hours to a work month at 3.6 months', 'about 9 months'],
    ['Real flags at 90% recall, 2% false alarms, 0.1% base rate', 'about 4%'],
    ['SB 53 transparency reports required', 'since 1 Jan 2026'],
  ],
  rules: [
    'Read every capability result as a lower bound and ask how hard the testers tried.',
    'Keep one monitor that is never used in training.',
    'Check the base rate before you trust an alarm.',
    'Ask which snapshot was tested, what is missing and what outsiders published.',
    'A long time horizon signals autonomy, not danger in a specific domain.',
  ],
} satisfies Cheatsheet
