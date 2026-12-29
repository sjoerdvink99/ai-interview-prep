import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'the-risk-landscape': 'Misuse, misalignment, mistakes and structural risks each need their own defenses.',
    'harms-today': 'Most harm so far comes from ordinary systems used at scale and trusted too much.',
    'thinking-about-risk': 'When harms are heavy-tailed, a few rare events make up most of the total.',
    'the-ai-value-chain': 'Each actor controls different decisions, so the law gives each role different duties.',
  },
  formulas: [
    ['\\text{likelihood} \\times \\text{severity}', 'Risk, summed over the ways things can go wrong'],
    [
      'N\\,p_{\\text{try}}\\,p_{\\text{uplift}}\\,p_{\\text{bypass}}\\,p_{\\text{succeed}}',
      'Expected harm when each of $N$ people with harmful intent must pass every step',
    ],
    ['p^{\\,1-1/\\alpha}', 'Share of all harm from the worst fraction $p$ of events, for a power law with tail index $\\alpha$'],
    [
      '\\pi\\,\\text{TPR} + (1-\\pi)\\,\\text{FPR}',
      'Selection rate of a group with base rate $\\pi$, from its true and false positive rates',
    ],
  ],
  terms: [
    ['Misalignment', 'The model knowingly pursues a goal its developers did not intend'],
    ['Structural risk', 'Harm from many actors and systems interacting, with no single one at fault'],
    ['Uplift', 'Help a model gives beyond what books and the internet already give'],
    ['Automation bias', 'Accepting a machine’s output without enough checking'],
    ['GDPR Article 22', 'Right not to face a solely automated decision with legal or similar effects, with narrow exceptions'],
    ['Provider', 'Develops an AI system or model, or has it developed, and markets it under its own name'],
    ['Deployer', 'Uses an AI system under its own authority in a professional capacity'],
  ],
  numbers: [
    ['Harm from the worst 1% of events, tail index 1.2', '46%'],
    ['Same share with a thin tail', 'under 6%'],
    ['Aviation target per catastrophic failure condition', 'about 10⁻⁹ per flight hour'],
    ['Nuclear core damage target', 'below about 1 in 10,000 per reactor-year'],
    ['Dutch fine in the childcare benefits scandal', '€2.75 million'],
    ['EU product liability rules cover software', 'products marketed from 9 Dec 2026'],
  ],
  rules: [
    'Judge a risk by severity, likelihood and reversibility.',
    'Halving any link in a threat chain halves the expected harm.',
    'Use a risk matrix to sort a conversation, not to make a decision.',
    'When base rates differ, a useful system cannot equalize both error rates and selection rates.',
    'Once weights are open, the developer cannot monitor use or recall copies.',
  ],
} satisfies Cheatsheet
