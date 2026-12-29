import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    derivatives: 'A derivative tells you how much the output moves when you nudge the input.',
    gradients: 'The gradient points steepest uphill, and its length says how steep the climb is.',
    'chain-rule': 'Rates of change multiply along a chain of functions.',
    'taylor-approximation': 'Close to any point, a smooth function looks like a straight line.',
    integrals: 'An integral adds up infinitely many thin pieces of a changing quantity.',
  },
  formulas: [
    ["f'(x) = \\lim_{h \\to 0} \\tfrac{f(x+h) - f(x)}{h}", 'Derivative, the slope of $f$ at $x$'],
    ['\\tfrac{d}{dx}\\,x^n = n x^{n-1}', 'Power rule'],
    ['D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}}', 'Slope of $f$ when you move in unit direction $\\hat{\\mathbf{u}}$'],
    ['\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}', 'Chain rule, where $x$ affects $u$ and $u$ affects $y$'],
    ["f(x) + f'(x)\\Delta + \\tfrac{1}{2}f''(x)\\Delta^2", 'Second-order estimate of $f(x + \\Delta)$ for a small step $\\Delta$'],
    ['\\int_a^b f(x)\\,dx = F(b) - F(a)', 'Area under $f$, where $F$ has derivative $f$'],
    ['\\mathbb{E}[f(X)] = \\int f(x)\\,p(x)\\,dx', 'Average of $f$ weighted by the density $p$'],
  ],
  terms: [
    ['Partial derivative', 'Slope for one input while the others stay fixed'],
    ['Gradient', 'Vector of all partial derivatives'],
    ['Hessian', 'Matrix of all second partial derivatives, the curvature'],
  ],
  rules: [
    'A zero gradient can be a minimum, a maximum or a saddle.',
    'When a variable reaches the output along several paths, add the products of all paths.',
    'Do not trust a first-order estimate for large steps, because it can even have the wrong sign.',
    'Steering effects grow in proportion at first, then saturate or break as you push harder.',
  ],
} satisfies Cheatsheet
