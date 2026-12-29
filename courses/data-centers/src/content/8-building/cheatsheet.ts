import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'from-idea-to-opening': 'The longest chain of jobs sets the opening date, and it often runs through a transformer or the grid.',
    'neighbors-and-permits': 'The gains are spread wide and the burden lands in one place. Both sides have solid numbers.',
    'laws-and-reporting': 'Rules make a data center show its numbers, meet a limit or pay for the grid.',
    'reading-an-announcement': 'Sort what is said, vague and missing. Then estimate the rest and call it your own estimate.',
    'design-your-own': 'There is no best design. There is one that fits its place, its work and its budget.',
  },
  formulas: [
    ['E = P_{\\text{IT}} \\times 8760 \\times \\text{PUE}', 'Energy a year at full load'],
    [
      '\\text{chips} = \\frac{P_{\\text{site}}}{\\text{PUE} \\times 1.67\\ \\text{kW}}',
      'A rough count of AI chips from the announced power',
    ],
    ['L_2 = L_1 - 20 \\log_{10}(d_2 / d_1)', 'Noise in dB at a new distance. Double the distance takes off 6 dB'],
  ],
  terms: [
    ['Critical path', 'The chain of jobs that sets the opening date'],
    ['Slack', 'How long a job can slip without harm'],
    ['Long-lead equipment', 'Machines that take months or years to arrive'],
    ['Zoning', 'Rules on what may be built where'],
    ['By right', 'Allowed without a public vote'],
    ['Tax abatement', 'Less tax for some years, to attract a company'],
    ['Curtailment', 'Being told to use less power to protect the grid'],
    ['Trade-off', 'More of one thing for less of another'],
  ],
  numbers: [
    ['Large transformer, order to delivery', 'about 128 weeks (2025)'],
    ['One building, construction only', '12 to 18 months'],
    ['EU reporting starts at', '500 kW of computers, due May 15 each year'],
    ['Dutch hyperscale rule', '70 MW or more and over 10 hectares'],
    ['Texas large-load rules start at', '75 MW'],
    ['1 GW at 80% load', '7 TWh a year, about 670,000 US homes'],
    ['All-in cost of 1 GW', '$38 to $60 billion'],
    ['Building without chips', '$10 to $20 million per MW'],
  ],
  rules: [
    'Order the slowest item first.',
    'Ask for the jobs after opening and the tax after the discount.',
    'Check if a rule is proposed, signed or in force.',
    'Write down whose number it is.',
    'Use a model to compare designs, not to promise a result.',
  ],
} satisfies Cheatsheet
