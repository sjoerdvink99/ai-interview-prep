import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'learning-together': 'When all agents learn at once, what works keeps changing.',
    'self-play': 'A copy of yourself is always an equal opponent, but you can run in circles or invent private habits.',
    'team-rewards': 'One team score tells an agent little, so ask what would have happened without it.',
    'emergent-behavior': 'A group can do things that no rule and no member planned.',
  },
  formulas: [
    ['Q \\leftarrow Q + 0.1\\,(r - Q)', 'Belief $Q$ in an action moves a tenth of the way to the reward $r$'],
    ['D_i = G - G_{-i}', 'Own effect of agent $i$, with team score $G$ and the score without it $G_{-i}$'],
  ],
  terms: [
    ['Moving target', 'The best action changes because the others change'],
    ['Opponent pool', 'Older versions that you keep to train against'],
    ['Cross-play', 'A test with partners from another training run'],
    ['Credit assignment', 'Finding out who caused a result'],
    ['Central training', 'A coach sees everything in training, and agents later act alone'],
    ['Emergent behavior', 'Behavior of the group that nobody planned'],
  ],
  numbers: [
    ['AlphaZero, training time until it was stronger than Stockfish', '4 hours'],
    ['Hanabi with its own team and with a stranger', '24.0 and 2.5 of 25'],
    ['Hide and seek, phases of strategy', '6'],
    ['Agents that heard about the party, and invited guests who came', '13 of 25, and 5 of 12'],
  ],
  rules: [
    'Report how many runs succeed, because one run can be luck.',
    'Change one agent at a time.',
    'Test a team with a partner it has never met.',
    'Reward the change in the result and not the activity.',
    'Grow a group step by step and measure the whole group.',
  ],
} satisfies Cheatsheet
