import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'games-and-payoffs': 'In a game your result depends on others too, and sensible moves can leave everyone worse off.',
    'nash-equilibrium': 'An outcome is stable when nobody gains by changing only their own move, even if it is bad.',
    'repeated-games': 'Agents that expect to meet again have a reason to cooperate today.',
    'the-commons': 'A shared resource collapses when everyone takes a little more than it can give.',
  },
  formulas: [
    ['\\frac{3}{1-w}', 'Expected points for sharing in every round, when another round comes with chance $w$'],
    ['5 + \\frac{w}{1-w}', 'Expected points for hiding from now on, against a partner who never forgives'],
    ['1 - 2g = 2g - 1', 'The guard is balanced when both ways in are equally bad for the thief, so $g = 0.5$'],
  ],
  terms: [
    ['Best answer', 'The move that gives you the most, given what the other one does'],
    ['Dominant move', 'Best whatever the other one does'],
    ['Nash equilibrium', 'Nobody gains by moving alone'],
    ['Mixed strategy', 'Choosing at random with fixed chances'],
    ['Tit for tat', 'Share first, then copy the last move of the other player'],
    ['Commons', 'A resource that many use and nobody owns alone'],
  ],
  numbers: [
    ['Both share, both hide', '3 points each, 1 point each'],
    ['Sharing pays from', 'a 50% chance of another round'],
    ['Lake with 10 and with 12 tons per agent', '600 and 160 tons in a year'],
    ['Best model in the lake experiment', 'below 54% of runs survived'],
  ],
  rules: [
    'Change the rules of the game, because smarter agents do not escape a bad one.',
    'Write down who goes first when several outcomes are fine.',
    'Check at random, so that there is no pattern to learn.',
    'Give agents fixed names and keep a record of what they did.',
    'Enforce limits on shared resources in code.',
  ],
} satisfies Cheatsheet
