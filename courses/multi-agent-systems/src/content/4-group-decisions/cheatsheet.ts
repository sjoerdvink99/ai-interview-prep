import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    voting: 'The same rankings can give different winners, so the voting rule is part of the decision.',
    'majority-and-debate': 'A majority beats its members if they are usually right and make different mistakes.',
    auctions: 'If the winner pays the second highest bid, bidding your true value is the best plan.',
    'sharing-the-reward': 'A fair share is the average of what an agent adds, over all orders of joining.',
  },
  formulas: [
    ['3p^2 - 2p^3', 'Chance that a majority of three is right, when each agent is right with chance $p$'],
    ['v - b', 'Gain at the first price, with value $v$ and your own bid $b$'],
    ['v - r', 'Gain at the second price, with value $v$ and best rival bid $r$'],
    ['2^n - 1', 'Teams to test for exact shares with $n$ agents'],
  ],
  terms: [
    ['Condorcet winner', 'Beats every other option one against one'],
    ['Condorcet cycle', 'A beats B, B beats C and C beats A'],
    ['Arrow’s theorem', 'No way to rank three or more options as a group is without flaws'],
    ['Mechanism design', 'Choosing rules so that selfish players do what you want'],
    ['Shapley value', 'Average added value over all orders of joining'],
  ],
  numbers: [
    ['Majority of 3 and of 15, each right 70%', '78% and 95%'],
    ['Arithmetic with one agent, a vote and a debate', '67%, 69% and 82%'],
    ['Best first-price bid at value 60, one uniform rival', '30'],
  ],
  rules: [
    'Choose the voting rule before you see the votes.',
    'Bring equal answers together before you count.',
    'Run a test instead of a vote when you can.',
    'Let agents answer alone before they talk.',
    'Give bidders a budget that can run out.',
  ],
} satisfies Cheatsheet
