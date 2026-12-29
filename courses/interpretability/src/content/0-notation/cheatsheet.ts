import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'sets-and-functions': 'A set is a bag of things, and a function turns each input into exactly one output.',
    'sums-and-products': 'Σ and Π are loops that add or multiply one pattern for every value of a counter.',
    'exponentials-and-logarithms': 'The exponential turns adding into multiplying, and the logarithm turns it back.',
  },
  formulas: [
    ['(g \\circ f)(x) = g(f(x))', 'Composition, first $f$ and then $g$'],
    ['\\sum_{i=1}^{n} a_i', 'Add $a_1$ up to $a_n$'],
    ['\\prod_{i=1}^{n} a_i', 'Multiply $a_1$ up to $a_n$'],
    ['z = \\sum_{j=1}^{d} w_j x_j + b', 'Weighted sum of a neuron with weights $w$, inputs $x$ and bias $b$'],
    ['e^{a+b} = e^a \\cdot e^b', 'Exponentials turn a sum into a product'],
    ['\\ln(ab) = \\ln a + \\ln b', 'Logs turn a product into a sum'],
    ['\\ln(a^b) = b \\ln a', 'Log of a power'],
    ['\\sum_{t=1}^{T} \\log p(x_t \\mid x_{<t})', 'Log-probability of a sequence of $T$ tokens'],
  ],
  terms: [
    ['x ∈ A', 'x is an element of the set A'],
    ['A ⊆ B', 'Every element of A is also in B'],
    ['ℝⁿ', 'All lists of n real numbers'],
    ['f : A → B', 'f takes inputs from A and returns outputs in B'],
    ['∀ and ∃', 'For all, and there exists'],
    [':=', 'Is defined as'],
    ['∝', 'Equal up to a constant factor'],
    ['Logits', 'Raw scores a model outputs before softmax'],
  ],
  rules: [
    'Read g ∘ f from right to left, because f is applied first.',
    'Two inputs may share one output, but one input never has two outputs.',
    'In a matrix subscript the row comes first and the column second.',
    'Add log-probabilities, because multiplying many small numbers becomes too small to store.',
    'An increase of 1 in natural log means about 2.7 times more likely.',
  ],
} satisfies Cheatsheet
