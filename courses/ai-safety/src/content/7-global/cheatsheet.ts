import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    china: 'China writes narrow rules per technology and reviews public generative AI that can shape opinion before launch.',
    'other-national-approaches': 'Countries differ in how binding and how broad their AI rules are.',
    'international-coordination': 'There are many shared principles and institutions, but very little binding law.',
    'compute-and-export-controls': 'Compute is the input governments can see, count and withhold.',
  },
  formulas: [
    ['C_{\\text{ref}}/g^{\\,t}', 'Compute that matches a $C_{\\text{ref}}$ model $t$ years later, with efficiency gain $g$ per year'],
    [
      't^{*} = \\frac{\\log (C_{\\text{ref}}/C_{\\text{thr}})}{\\log g}',
      'Years until a model above threshold $C_{\\text{thr}}$ can be matched below it',
    ],
  ],
  terms: [
    ['CAC', 'China’s main internet regulator, which leads its AI rules'],
    ['Explicit and implicit labels', 'Marks people can perceive, and hidden marks in metadata'],
    ['Brussels effect', 'EU rules spreading because firms apply them everywhere or countries copy them'],
    ['Council of Europe convention', 'First binding AI treaty, which binds a state only once it ratifies'],
    ['Race to the bottom', 'Competitors cutting safety because each fears falling behind'],
    ['Hardware-enabled mechanism', 'Chip feature that supports governance, such as proving its location'],
  ],
  numbers: [
    ['China’s generative AI measures', 'Aug 2023'],
    ['China’s labeling measures', '1 Sep 2025'],
    ['South Korea’s AI Basic Act in force', '22 Jan 2026'],
    ['South Korea’s extra safety duties', 'from 10²⁶ FLOP, for the most advanced systems'],
    ['US chip export controls on China', 'since Oct 2022'],
    ['US sales of H200 chips to China', 'case-by-case licenses since Jan 2026'],
    ['Compute for equal performance, 2012 to 2023', 'halves about every 8 months'],
    ['Time for a 10× compute gap to close', 'about 2.2 years at 2.8× per year'],
  ],
  rules: [
    'Check a primary source before quoting a national rule, because these change quickly.',
    'Limits between rivals need a way to verify that others keep them.',
    'A fixed compute threshold covers less capability every year.',
    'Export controls first covered only shipping chips, and a US rule on renting them abroad came in November 2026.',
    'Treat efficiency trends as rough, since the 95% interval for halving is about 5 to 14 months.',
  ],
} satisfies Cheatsheet
