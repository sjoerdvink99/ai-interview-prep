import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'ironies-of-automation': 'Automation leaves people the hardest part, with the least practice.',
    'calibrated-trust': 'Good trust matches what the system can do, for each kind of task.',
    'algorithm-aversion': 'People expect much from algorithms and drop them after a mistake they can see.',
    'measuring-reliance': 'Count how often people follow good advice and how often they resist bad advice.',
    'showing-uncertainty': 'An honest signal of doubt tells people what to check.',
    'making-people-think': 'A small obstacle before the advice makes people think, and they like it less.',
  },
  formulas: [
    [
      '\\text{good advice followed} = \\frac{\\text{switched to a right AI}}{\\text{you wrong, AI right}}',
      'Also called relative AI reliance, or RAIR',
    ],
    [
      '\\text{bad advice resisted} = \\frac{\\text{kept your right answer}}{\\text{you right, AI wrong}}',
      'Also called relative self-reliance, or RSR',
    ],
  ],
  terms: [
    ['Trust', 'Being willing to depend on something that could fail you'],
    ['Reliance', 'What you do. You follow the system or you do not'],
    ['Overreliance', 'Following the AI when it is wrong'],
    ['Underreliance', 'Not following the AI when it is right'],
    ['Out of the loop', 'Not knowing what is going on, because the machine did the work'],
    ['Cognitive forcing function', 'A small obstacle that makes you think at the right moment'],
  ],
  numbers: [
    ['49%, 8%, 27%', 'Found the right ingredient when the AI was wrong, for no AI, explained advice, and thinking first'],
    ['80.9% to 74.8%', 'Agreement with an AI when half of its answers begin with "I\'m not sure, but…"'],
  ],
  rules: [
    'Aim for trust that fits, not for more trust.',
    'Test with cases where the AI is wrong.',
    'Include a condition without AI.',
    'Let doubt differ between answers and point to an action.',
    'Do not pick a design only because people like it.',
  ],
} satisfies Cheatsheet
