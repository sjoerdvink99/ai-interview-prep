import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'how-the-act-works': 'The AI Act is a product safety law that scales its duties with how AI is used.',
    'prohibited-practices': 'A short list of uses is banned, whatever safeguards are added.',
    'high-risk-systems': 'Providers must show a system meets the rules before sale, and deployers must supervise it.',
    'transparency-duties': 'People should know when they deal with a machine or with content made by one.',
    'general-purpose-models': 'Every general-purpose model has light duties, and the most capable have heavy ones.',
  },
  formulas: [
    ['C \\approx 6ND', 'Training compute in FLOP for $N$ parameters and $D$ training tokens'],
    ['C > 10^{25}', 'Compute at which a general-purpose model is presumed to have systemic risk'],
    [
      'z = \\frac{G - \\gamma T}{\\sqrt{T\\gamma(1-\\gamma)}}',
      'Watermark evidence from $G$ green tokens out of $T$, when chance gives a share $\\gamma$',
    ],
  ],
  terms: [
    ['AI system', 'A machine-based system that infers from its input how to generate outputs'],
    ['Annex I and Annex III', 'Lists of regulated products and of sensitive areas where AI can be high-risk'],
    ['Conformity assessment', 'Check before sale that a system meets the requirements, usually by the provider'],
    ['FRIA', 'Fundamental rights impact assessment, required of certain deployers before first use'],
    ['C2PA', 'Open standard for signed metadata that records how media was made and edited'],
    ['GPAI Code of Practice', 'Voluntary code that signatories can follow to show they comply'],
  ],
  numbers: [
    ['Bans apply', '2 Feb 2025'],
    ['General-purpose model duties', '2 Aug 2025, enforced from 2 Aug 2026'],
    ['Transparency duties (Article 50)', '2 Aug 2026'],
    ['Ban on AI for sexual abuse imagery', '2 Dec 2026'],
    ['High-risk rules, Annex III areas', '2 Dec 2027'],
    ['High-risk rules, Annex I products', '2 Aug 2028'],
    ['Maximum fine for banned practices', '€35M or 7% of worldwide turnover'],
    ['Maximum fine for most other breaches', '€15M or 3% of worldwide turnover'],
  ],
  rules: [
    'The Act also reaches providers and deployers outside the EU when the output is used in the EU.',
    'A system in an Annex III area that profiles people is always high-risk.',
    'A deployer that puts its name on a high-risk system or substantially modifies it becomes its provider.',
    'Fine caps use the higher amount, but Article 99 uses the lower one for small and medium-sized companies.',
    'Combine signed metadata with watermarks, because each can be removed or weakened.',
  ],
} satisfies Cheatsheet
