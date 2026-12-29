import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    attention: 'Each token scores the others with dot products and blends in what matches best.',
    'multi-head-attention': 'Many small attention steps run side by side, each looking for its own relation.',
    position: 'Attention ignores order, so the position is added to the vectors or turned into them.',
    'residual-stream': 'Every block adds a vector to one running total, and nothing is erased.',
    layernorm: 'Every block reads a copy of the stream with a steady size.',
    unembedding: 'Each token has a readout direction, and its logit is a dot product with the final vector.',
    'the-whole-transformer': 'Attention lets tokens talk, and the MLP processes each token alone.',
    'transformer-families': 'Decoders see the past, encoders see everything, and encoder-decoders read one text and write another.',
  },
  formulas: [
    [
      '\\mathrm{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right) V',
      'Attention with queries $Q$, keys $K$ of length $d_k$ and values $V$',
    ],
    ['d_k = d_{\\text{model}}/H', 'Usual query and key size with $H$ heads'],
    [
      '\\mathbf{h}_L = \\mathbf{x}_0 + \\sum_\\ell (\\mathrm{Attn}_\\ell + \\mathrm{MLP}_\\ell)',
      'Final stream, the start vector plus every block output',
    ],
    [
      '\\mathrm{LN}(\\mathbf{x}) = \\gamma \\odot \\frac{\\mathbf{x} - \\mu}{\\sigma} + \\beta',
      'LayerNorm with mean $\\mu$, spread $\\sigma$, and learned scale $\\gamma$ and shift $\\beta$',
    ],
    [
      '\\mathbf{h}_{\\ell+1} = \\mathbf{h}_\\ell + \\mathrm{Block}(\\mathrm{LN}(\\mathbf{h}_\\ell))',
      'Pre-norm, which normalizes only the copy a block reads',
    ],
    ['\\ell_t = \\mathbf{u}_t\\cdot\\mathbf{h}_L', 'Logit of token $t$ with readout direction $\\mathbf{u}_t$'],
  ],
  terms: [
    ['Query', 'What a token is looking for'],
    ['Key', 'What a token can be found by'],
    ['Value', 'What a token hands over when it is picked'],
    ['Causal mask', 'Stops a token from attending to later tokens'],
    ['Head', 'One small attention step with its own queries, keys and values'],
    ['RoPE', 'Turning queries and keys by an angle that depends on their position'],
    ['Cross-attention', 'Queries from one sequence, keys and values from another'],
    ['RMSNorm', 'LayerNorm without the centering step'],
  ],
  numbers: [
    ['GPT-2 small', '12 layers, 12 heads, width 768, 124 million parameters'],
    ['MLP share', '46% of the parameters of GPT-2 small'],
  ],
  rules: [
    'The attention pattern shows where information moves, not what moves.',
    'Divide by √d_k, because large scores make the gradients nearly vanish.',
    'More heads do not cost more weights, because each head is narrower.',
    'Only attention moves information between tokens.',
  ],
} satisfies Cheatsheet
