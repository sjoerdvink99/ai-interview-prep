import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    convolutions: 'A convolution slides one small pattern detector over the whole image.',
    'recurrent-networks': 'A recurrent network rewrites one running memory at every step, so early words fade.',
    'connection-patterns': 'Network designs differ mainly in which inputs each output may read.',
  },
  formulas: [
    ['y_{ij} = \\sum_{u,v} w_{uv}\\,x_{i+u,\\,j+v}', 'Convolution, the dot product of kernel $w$ with one patch of $x$'],
    [
      '\\mathbf{h}_t = \\tanh(W\\mathbf{h}_{t-1} + U\\mathbf{x}_t)',
      'Recurrent step from old memory $\\mathbf{h}_{t-1}$ and input $\\mathbf{x}_t$',
    ],
    ['1 + 2L', 'Inputs that reach one output after $L$ convolution layers with one neighbor on each side'],
  ],
  terms: [
    ['Kernel', 'Small grid of weights that slides over the image'],
    ['Feature map', 'Grid of scores that shows where a pattern appears'],
    ['Receptive field', 'Region of the input that can influence one unit'],
    ['Hidden state', 'Running memory of a recurrent network'],
    ['Gate', 'Numbers from 0 to 1 that decide what to keep'],
    ['Inductive bias', 'Assumption about the data that is built into the design'],
  ],
  rules: [
    'A strong assumption saves data when it is true and hurts when it is false.',
    'Use a convolution when the same pattern can appear anywhere.',
    'Use a graph network when the links are given.',
    'Attention costs a hundred times more when the input gets ten times longer.',
  ],
} satisfies Cheatsheet
