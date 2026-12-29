import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'activation-patching': 'Swapping activations between two runs shows which parts cause a behavior.',
    'attribution-patching': 'Slope times step estimates every patch at once from three passes.',
    'concept-erasure': 'A concept is linearly gone exactly when the class averages are equal.',
    'representation-editing': 'You can edit a subspace, add a whole task or change one fact in the weights.',
    'sae-variants': 'SAE variants differ in how they pick the few latents that fire.',
    'circuit-tracing': 'Sparse replacements for MLPs let you trace which features cause which.',
    'feature-geometry': 'Some concepts live on curves, so steer along the curve and not through it.',
  },
  formulas: [
    [
      '\\frac{m_{\\text{patch}} - m_{\\text{corr}}}{m_{\\text{clean}} - m_{\\text{corr}}}',
      'Share of the behavior recovered by a patch, for metric $m$ on the clean and corrupted runs',
    ],
    [
      '\\nabla_{\\mathbf{a}} m \\cdot (\\mathbf{a}^{\\text{clean}} - \\mathbf{a}^{\\text{corr}})',
      'Attribution patching, with the gradient taken on the corrupted run',
    ],
    [
      '\\mathbf{x} - \\boldsymbol{\\delta}\\,\\frac{\\boldsymbol{\\delta}^\\top\\Sigma^{-1}(\\mathbf{x}-\\boldsymbol{\\mu})}{\\boldsymbol{\\delta}^\\top\\Sigma^{-1}\\boldsymbol{\\delta}}',
      'LEACE for two classes, with mean difference $\\boldsymbol{\\delta}$, overall mean $\\boldsymbol{\\mu}$ and covariance $\\Sigma$',
    ],
    [
      '\\mathbf{h} + R^\\top(W\\mathbf{h} + \\mathbf{b} - R\\mathbf{h})',
      'LoReFT, which rewrites $\\mathbf{h}$ only inside the subspace spanned by the rows of $R$',
    ],
    [
      'W + (\\mathbf{v}^* - W\\mathbf{k}^*)\\,\\mathbf{q}^\\top',
      'ROME, which makes key $\\mathbf{k}^*$ give value $\\mathbf{v}^*$, with $\\mathbf{q}\\cdot\\mathbf{k}^* = 1$',
    ],
    [
      '\\text{FVU} = \\frac{\\mathbb{E}\\,\\|\\mathbf{x} - \\hat{\\mathbf{x}}\\|^2}{\\mathbb{E}\\,\\|\\mathbf{x} - \\mathbb{E}[\\mathbf{x}]\\|^2}',
      'Share of variance that the SAE reconstruction $\\hat{\\mathbf{x}}$ leaves unexplained',
    ],
    [
      'a_i\\,\\mathbf{e}_j^\\top\\mathbf{d}_i',
      'Graph edge from feature $i$ with activation $a_i$ and decoder $\\mathbf{d}_i$ to encoder $\\mathbf{e}_j$',
    ],
    ["\\mathbf{h}' = R_{\\alpha\\phi}\\,\\boldsymbol{\\mu}", 'Steering on a circle, a turn over share $\\alpha$ of the angle $\\phi$'],
  ],
  terms: [
    ['Denoising', 'Patching clean into corrupted, to test whether a part is enough'],
    ['Noising', 'Patching corrupted into clean, to test whether a part is needed'],
    ['TopK SAE', 'Keeps exactly the k largest scores, without shrinkage'],
    ['JumpReLU SAE', 'Learns a threshold per latent and keeps the full score above it'],
    ['Feature splitting', 'One broad feature becomes several narrow ones in a larger dictionary'],
    ['Feature absorption', 'A specific latent takes over and the general one stops firing'],
    ['Transcoder', 'Imitates an MLP from input to output through sparse features'],
    ['Crosscoder', 'One feature dictionary shared by several layers or models'],
  ],
  rules: [
    'Patch in both directions, because backup components can hide an effect.',
    'Use attribution patching to shortlist, then confirm with real activation patching.',
    'Test edits on inputs that should change and on inputs that should not.',
    'Compare SAEs by their whole curve of error against active latents, not at one setting.',
    'Treat an attribution graph as a hypothesis until interventions on the real model confirm it.',
  ],
} satisfies Cheatsheet
