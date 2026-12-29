import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'high-dimensional-geometry': 'Random vectors in high dimensions are almost perpendicular and equally long.',
    'random-projections': 'A linear projection is a shadow, so trust separations and distrust overlaps.',
    mds: 'MDS draws a map from a table of distances and is only as good as those distances.',
    't-sne': 't-SNE keeps true neighbors together and promises little about anything else.',
    umap: 'UMAP links each point to its nearest neighbors and lays that network out in 2D.',
    distortions: 'Every 2D picture glues strangers together or tears neighbors apart.',
    interpolation: 'A straight line between two points can leave the region where the data lives.',
    autoencoders: 'An autoencoder learns its own map by squeezing data through a short code.',
  },
  formulas: [
    ['\\cos\\theta \\approx \\pm 1/\\sqrt{d}', 'Typical cosine of two random vectors in $d$ dimensions'],
    ['\\|\\mathbf{x}\\| \\approx \\sqrt{d}', 'Length of a standard Gaussian vector'],
    ['k = O(\\log n / \\varepsilon^2)', 'Random directions that keep all distances of $n$ points within $1 \\pm \\varepsilon$'],
    ['\\sum_{i<j} (d_{ij} - \\hat{d}_{ij})^2', 'MDS stress between original distances $d$ and layout distances $\\hat{d}$'],
    [
      '\\mathrm{KL}(P\\,\\|\\,Q) = \\sum_{i \\ne j} p_{ij}\\log\\frac{p_{ij}}{q_{ij}}',
      't-SNE loss for neighbor probabilities $p$ in the data and $q$ in the picture',
    ],
    [
      'w_{ij} = \\exp\\!\\left(-\\frac{d_{ij} - \\rho_i}{\\sigma_i}\\right)',
      'UMAP edge weight, with nearest distance $\\rho_i$ and local scale $\\sigma_i$',
    ],
    ['(1-t)\\,\\mathbf{z}_0 + t\\,\\mathbf{z}_1', 'Lerp, the straight line from $\\mathbf{z}_0$ to $\\mathbf{z}_1$'],
    ['\\|\\mathbf{x} - g_\\theta(f_\\phi(\\mathbf{x}))\\|^2', 'Autoencoder loss with encoder $f_\\phi$ and decoder $g_\\theta$'],
  ],
  terms: [
    ['Shepard diagram', 'Plot of true distance against distance on screen for every pair'],
    ['Geodesic distance', 'Length of the shortest path that stays on the data'],
    ['Perplexity', 'Roughly the number of neighbors each point attends to in t-SNE'],
    ['Trustworthiness', 'Score for gluing, whether close points in the picture are really close'],
    ['Continuity', 'Score for tearing, whether true neighbors stay together'],
    ['Slerp', 'Interpolation that rotates along the shell and keeps the length'],
    ['Manifold', 'Curved, lower-dimensional surface that the data lies on'],
    ['VAE', 'Autoencoder that turns each input into a cloud and packs the clouds together'],
  ],
  rules: [
    'Compare a cosine similarity with the random baseline 1/√d.',
    'Never read cluster sizes or the gaps between clusters in t-SNE and UMAP plots.',
    'Rerun with other seeds and settings, and check against a linear view such as PCA.',
    'Interpolate in the original space, then project to look at it.',
    'Confirm a pattern in the original space with a probe or an intervention.',
  ],
} satisfies Cheatsheet
