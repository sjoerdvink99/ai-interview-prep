import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'replace-or-assist': 'A machine can do the work for you or make you better at it, and good systems combine the two.',
    'the-two-gulfs': 'You cross one gulf to tell a system what you want and another to understand what it did.',
    'agents-or-direct-manipulation': 'An agent saves effort and takes away control, so count the checking as well.',
    'mixed-initiative': 'A system should act, ask or wait, depending on how sure it is and what a mistake costs.',
    'levels-of-automation': 'Choose the level of automation separately for gathering, analyzing, deciding and acting.',
  },
  formulas: [
    [
      'p^* = \\frac{\\text{harm}}{\\text{harm} + \\text{gain}}',
      'Act instead of wait when the chance $p$ that help is wanted is above $p^*$',
    ],
  ],
  terms: [
    ['Symbiosis', 'Licklider, 1960. People and computers think together'],
    ['Augmentation', 'Making a person more able instead of replacing them'],
    ['Direct manipulation', 'Acting on visible objects, with changes you see and can undo'],
    ['Interface agent', 'Software that learns your habits and acts for you'],
    ['Mixed initiative', 'Both the person and the system can take the next step'],
    ['Level 5, 6 and 7', 'Acts after your yes, acts unless you say no, acts and then tells you'],
  ],
  rules: [
    'Decide first what the person must still understand or decide.',
    'Help people check the result, not only start the task.',
    'Count the time to instruct, watch, check and repair.',
    'Make a wrong guess cheap before you let a system act.',
    'Never say "human in the loop" without the stage, the level and the time.',
  ],
} satisfies Cheatsheet
