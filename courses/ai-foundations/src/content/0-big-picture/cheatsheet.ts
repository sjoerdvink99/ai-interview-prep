import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'what-is-ai': 'Machine learning finds rules in examples, and deep learning does it with many-layered networks.',
    'learning-from-examples': 'A model is a formula with knobs, and training turns the knobs to lower the loss.',
    'classic-models': 'A line adds up points, a tree asks questions, and neighbors copy.',
  },
  formulas: [
    ['\\hat{y} = wx + b', 'Guess of a linear model with parameters $w$ and $b$ for input $x$'],
    ['L = \\frac{1}{N}\\sum_i (\\hat{y}_i - y_i)^2', 'Mean squared error over $N$ examples with right answers $y_i$'],
  ],
  terms: [
    ['Parameter', 'Adjustable number inside a model, set by training'],
    ['Loss', 'One number that says how wrong the model is'],
    ['Supervised', 'Learning from examples that people labeled'],
    ['Self-supervised', 'Learning to guess a hidden part of the data'],
    ['Reinforcement', 'Learning from rewards for actions'],
    ['Gradient boosting', 'Many small trees, each correcting the ones before it'],
  ],
  rules: [
    'If you can write the rule down, program it instead of learning it.',
    'Ask what a system learned from and what it was trained to predict.',
    'Try a classic model first when your data is a table.',
    'Judge a model only on examples it has not seen.',
  ],
} satisfies Cheatsheet
