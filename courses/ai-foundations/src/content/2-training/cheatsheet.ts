import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'gradient-descent': 'Training repeats one move, a small step downhill on the loss.',
    optimizers: 'Momentum smooths the direction, and Adam gives every weight its own step size.',
    'going-deeper': 'Skip connections keep a direct road open for the learning signal.',
    overfitting: 'Only data the model never saw shows whether it learned or memorized.',
  },
  formulas: [
    ['\\theta \\leftarrow \\theta - \\eta\\,\\nabla_\\theta L(\\theta)', 'Gradient descent on loss $L$ with learning rate $\\eta$'],
    ['m \\leftarrow \\beta_1 m + (1 - \\beta_1)\\,g', 'Momentum, a running average of the gradients $g$'],
    [
      '\\theta \\leftarrow \\theta - \\eta\\,\\hat{m} / (\\sqrt{\\hat{v}} + \\epsilon)',
      'Adam, with average gradient $\\hat{m}$ and average squared gradient $\\hat{v}$',
    ],
    ['\\mathbf{h} + F(\\mathbf{h})', 'Skip connection around a layer $F$'],
    ['L + \\lambda \\sum_i w_i^2', 'Loss with weight decay of strength $\\lambda$'],
  ],
  terms: [
    ['Mini-batch', 'Small random set of examples used for one step'],
    ['Warmup', 'Raising the learning rate slowly at the start of training'],
    ['Vanishing gradient', 'Learning signal that fades on its way to the first layers'],
    ['Validation set', 'Hidden data for choosing between models'],
    ['Test set', 'Hidden data used once, for the final score'],
    ['Dropout', 'Switching off random neurons during training'],
  ],
  rules: [
    'If the loss explodes or turns into NaN, check the learning rate first.',
    'High error on both sets means underfitting, and a large gap means overfitting.',
    'More data beats every other remedy for overfitting.',
    'Never choose a model on the test set.',
  ],
} satisfies Cheatsheet
