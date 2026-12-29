import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'images-as-tokens': 'Cut a picture into patches, and a transformer reads it like a sentence.',
    'contrastive-learning': 'Matching pictures and captions attract, and all others repel.',
    'diffusion-models': 'Learn to remove a little noise, then start from pure noise and repeat.',
  },
  formulas: [
    ['N = (S/P)^2', 'Tokens for an image of $S$ by $S$ pixels with patches of $P$ pixels'],
    [
      'p_i = \\frac{e^{s_{ii}/\\tau}}{\\sum_j e^{s_{ij}/\\tau}}',
      'Chance that image $i$ picks its own caption, with similarities $s$ and temperature $\\tau$',
    ],
    [
      'x_t = \\sqrt{\\bar\\alpha_t}\\,x_0 + \\sqrt{1 - \\bar\\alpha_t}\\,\\epsilon',
      'Noisy picture from clean picture $x_0$ and noise $\\epsilon$, with share $\\bar\\alpha_t$ kept',
    ],
  ],
  terms: [
    ['Patch', 'Square piece of an image that becomes one token'],
    ['Vision transformer', 'Transformer that reads image patches'],
    ['Contrastive learning', 'Training that pulls matching pairs together and pushes others apart'],
    ['Zero-shot', 'Solving a task without labeled examples for it'],
    ['Denoiser', 'Network that predicts the noise in a picture'],
    ['Latent diffusion', 'Removing noise in a small compressed version of the picture'],
  ],
  numbers: [
    ['224 pixels, patch 16', '196 tokens'],
    ['Half the patch size', '4 times the tokens, 16 times the attention pairs'],
    ['CLIP', '400 million image and text pairs'],
  ],
  rules: [
    'If you can turn it into a list of vectors, a transformer can read it.',
    'Small patches show detail and cost much more.',
    'Pulling pairs together only works if you also push the others apart.',
  ],
} satisfies Cheatsheet
