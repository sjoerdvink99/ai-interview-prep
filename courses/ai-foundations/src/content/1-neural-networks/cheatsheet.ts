import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'the-neuron': 'A neuron is a detector that fires when the input points along its weights.',
    'activation-functions': 'Without a bend between layers, a deep network collapses into a single layer.',
    mlps: 'Each row of a weight matrix is one detector, and later layers combine earlier answers.',
    softmax: 'Softmax turns scores into probabilities, and only score differences matter.',
    backpropagation: 'One backward sweep gives the gradient for every weight at once.',
  },
  formulas: [
    ['a = \\sigma(\\mathbf{w}\\cdot\\mathbf{x} + b)', 'Output of a neuron with weights $\\mathbf{w}$, bias $b$ and sigmoid $\\sigma$'],
    ['\\sigma(z) = \\frac{1}{1 + e^{-z}}', 'Sigmoid, which squashes any number into 0 to 1'],
    ['\\mathbf{h} = \\phi(W\\mathbf{x} + \\mathbf{b})', 'One layer with activation function $\\phi$ and one row of $W$ per neuron'],
    ['\\frac{1}{N}\\sum_i (\\hat{y}_i - y_i)^2', 'Mean squared error between predictions $\\hat{y}$ and answers $y$'],
    ['-\\log p_\\theta(y \\mid \\mathbf{x})', 'Cross-entropy loss for the correct class $y$'],
    [
      '\\frac{\\partial L}{\\partial W} = \\boldsymbol{\\delta}\\,\\mathbf{x}^\\top',
      'Weight gradient, where $\\boldsymbol{\\delta}$ is the gradient at $\\mathbf{z} = W\\mathbf{x} + \\mathbf{b}$',
    ],
    ['p_i = \\frac{e^{z_i/T}}{\\sum_j e^{z_j/T}}', 'Softmax of logits $z$ at temperature $T$'],
    ["\\sigma'(z) = a(1 - a)", 'Slope of the sigmoid at output $a$'],
  ],
  terms: [
    ['Sigmoid', 'Output from 0 to 1, for probabilities and gates'],
    ['Tanh', 'Output from −1 to 1, for older recurrent networks'],
    ['ReLU', 'Keeps positive numbers and turns negative ones into 0'],
    ['GELU', 'Smooth ReLU, used in many transformers'],
    ['Decision boundary', 'Inputs where the neuron is exactly undecided'],
    ['Dead neuron', 'ReLU neuron that is negative for every example and cannot learn'],
    ['Forward pass', 'Computing every value from input to output'],
    ['Local derivative', 'How one step reacts to its own input'],
  ],
  rules: [
    'Check the shapes first, because a formula with mismatched shapes is wrong.',
    'Where the slope of an activation function is zero, no learning signal gets through.',
    'A superscript in parentheses is a layer number, not a power.',
    'All gradients together cost about as much as two extra forward passes.',
    'Temperature below 1 sharpens the distribution, and above 1 flattens it.',
  ],
} satisfies Cheatsheet
