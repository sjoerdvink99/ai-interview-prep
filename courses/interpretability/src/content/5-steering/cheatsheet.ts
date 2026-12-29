import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'logit-lens': 'Apply the readout at an earlier layer to see what the model would say so far.',
    'linear-representations': 'Many concepts are directions, and a dot product reads them out.',
    'steering-vectors': 'Adding a concept direction to the activations moves the behavior with it.',
    'directional-ablation': 'Removing one direction from every activation can erase a behavior.',
    superposition: 'Networks fit in more features than dimensions by letting directions overlap slightly.',
    'sparse-autoencoders': 'An SAE rewrites an activation as a sum of a few readable feature directions.',
  },
  formulas: [
    ['\\mathbf{h}\\cdot\\hat{\\mathbf{w}}', 'Concept score of activation $\\mathbf{h}$ along unit direction $\\hat{\\mathbf{w}}$'],
    [
      '\\mathbf{v} = \\boldsymbol{\\mu}_+ - \\boldsymbol{\\mu}_-',
      'Steering vector, the mean activation with the concept minus the mean without',
    ],
    ["\\mathbf{h}' = \\mathbf{h} + \\alpha\\mathbf{v}", 'Activation addition with strength $\\alpha$'],
    [
      "\\mathbf{h}' = \\mathbf{h} - (\\mathbf{h}\\cdot\\hat{\\mathbf{v}})\\,\\hat{\\mathbf{v}}",
      'Directional ablation, which sets the concept score to 0',
    ],
    ["W' = (I - \\hat{\\mathbf{v}}\\hat{\\mathbf{v}}^\\top)\\,W", 'Weights that can no longer write along $\\hat{\\mathbf{v}}$'],
    [
      '\\hat{x}_i = \\mathrm{ReLU}(\\mathbf{w}_i\\cdot\\mathbf{h} + b)',
      'Reading feature $i$ with direction $\\mathbf{w}_i$ out of superposition',
    ],
    [
      '\\|\\mathbf{x} - \\hat{\\mathbf{x}}\\|_2^2 + \\lambda\\|\\mathbf{f}\\|_1',
      'SAE loss for reconstruction $\\hat{\\mathbf{x}}$, features $\\mathbf{f}$ and sparsity weight $\\lambda$',
    ],
    ["\\mathbf{x}' = \\mathbf{x} + (c - f_i)\\,\\mathbf{d}_i", 'Clamping feature $i$ to $c$ along its decoder direction $\\mathbf{d}_i$'],
  ],
  terms: [
    ['Linear probe', 'Direction plus a cut-off that detects a concept'],
    ['Contrastive pair', 'Two inputs that differ only in the target concept'],
    ['Refusal direction', 'Single direction that controlled refusal in several chat models'],
    ['Necessity test', 'Ablate a direction and see whether the behavior disappears'],
    ['Sufficiency test', 'Add a direction and see whether the behavior appears'],
    ['Sparse features', 'Features of which any one input activates only a few'],
    ['Polysemantic neuron', 'Neuron that responds to several unrelated features'],
    ['Logit lens', 'Applying the unembedding at an earlier layer'],
  ],
  rules: [
    'A probe that reads a concept does not prove that the model uses it.',
    'Do not trust the logit lens in early layers, where the readout can look like noise.',
    'Start in the middle layers, then try others, because the best layer differs per model and concept.',
    'Set the strength as a fraction of the typical activation length at that layer.',
    'Measure side effects with the KL divergence on unrelated inputs.',
  ],
} satisfies Cheatsheet
