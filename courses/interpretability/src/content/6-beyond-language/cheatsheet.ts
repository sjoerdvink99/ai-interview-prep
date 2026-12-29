import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'attribution-and-feature-visualization': 'Gradients show which inputs mattered and what input would excite a unit most.',
    'steering-diffusion-models': 'Guidance steers an image generator by adding an extra arrow at every step.',
    'steering-rl-agents': 'Change where an agent believes its goal is, and its behavior follows.',
  },
  formulas: [
    ['x_i\\,\\frac{\\partial F}{\\partial x_i}', 'Gradient × input, a rough contribution of input $i$ to output $F$'],
    [
      "(x_i - x'_i)\\int_0^1 \\frac{\\partial F(\\mathbf{x}(\\alpha))}{\\partial x_i}\\,d\\alpha",
      "Integrated gradients, on the straight path $\\mathbf{x}(\\alpha)$ from baseline $\\mathbf{x}'$ to $\\mathbf{x}$",
    ],
    ["\\sum_i \\text{IG}_i = F(\\mathbf{x}) - F(\\mathbf{x}')", 'Completeness, attributions add up to the change in output'],
    ['\\mathbf{s}(\\mathbf{x}) = \\nabla_{\\mathbf{x}} \\log p(\\mathbf{x})', 'Score, the arrow toward more likely images'],
    [
      '\\boldsymbol{\\epsilon}_\\varnothing + w\\,(\\boldsymbol{\\epsilon}_y - \\boldsymbol{\\epsilon}_\\varnothing)',
      'Classifier-free guidance at scale $w$, from noise predictions with prompt $y$ and without',
    ],
    [
      "\\pi(a \\mid s) = \\frac{e^{\\beta \\ell_a(s)}}{\\sum_{a'} e^{\\beta \\ell_{a'}(s)}}",
      'Policy over actions $a$ with scores $\\ell_a$ and decisiveness $\\beta$',
    ],
  ],
  terms: [
    ['Curve detector', 'Vision unit built from earlier line and curve detectors, one of the first circuits found'],
    ['Multimodal neuron', 'Unit that responds to a concept as a photo, a drawing or a written word'],
    ['Saliency map', 'Gradient of the output with respect to each input'],
    ['Feature visualization', 'Optimizing an input to excite one unit as much as possible'],
    ['h-space', 'Bottleneck of the denoising U-Net, where directions change attributes'],
    ['Concept Slider', 'Low-rank weight update that turns one concept up or down'],
    ['Cheese vector', 'Activations with cheese in the maze minus activations without'],
    ['Goal misgeneralization', 'Agent learns a different goal that fit the training data'],
  ],
  rules: [
    'Always report the baseline, because attributions only have meaning relative to it.',
    'Do not trust local gradients on a saturated network, where they are close to zero.',
    'Confirm attributions with real interventions.',
    'Check whether a paper writes the guidance scale as w or as 1 + w.',
    'Too much guidance gives artifacts, just as too much activation steering does.',
  ],
} satisfies Cheatsheet
