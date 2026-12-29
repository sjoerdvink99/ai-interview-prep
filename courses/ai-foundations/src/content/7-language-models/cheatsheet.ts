import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    pretraining: 'Guessing the next token trillions of times gives a model its knowledge.',
    'scaling-laws': 'More compute lowers the loss along a curve you can predict.',
    'in-context-learning': 'Examples in the prompt show the task without changing the weights.',
    'fine-tuning': 'Good examples and preferences turn a text predictor into an assistant.',
    'reinforcement-learning': 'Try, collect rewards, and do more of what worked.',
    'reasoning-models': 'Writing steps gives a model more computation and a memory.',
    'why-models-make-things-up': 'A model always has a likely next word, also when it does not know.',
  },
  formulas: [
    ['L = -\\log p', 'Loss for one token that had probability $p$'],
    ['C \\approx 6ND', 'Training compute for $N$ parameters and $D$ tokens'],
    ['L = E + \\frac{A}{N^{0.35}} + \\frac{B}{D^{0.37}}', 'Predicted loss with measured constants $E$, $A$ and $B$'],
    ['W_{\\text{new}} = W + BA', 'LoRA, with frozen weights $W$ and thin trained matrices $B$ and $A$'],
    ['G_t = r_{t+1} + \\gamma\\, r_{t+2} + \\cdots', 'Return, the sum of rewards $r$ with discount $\\gamma$'],
    ['t = c/(1 + c)', 'Confidence needed to answer when a mistake costs $c$ points'],
  ],
  terms: [
    ['Base model', 'Model after pretraining, which continues text'],
    ['Perplexity', 'Number of equally likely options that gives the same loss'],
    ['Few-shot', 'A prompt with a handful of examples'],
    ['LoRA', 'Fine-tuning a small correction on top of frozen weights'],
    ['Policy', 'How likely each action is in each situation'],
    ['Chain of thought', 'Steps a model writes before its answer'],
    ['Test-time compute', 'Compute spent while answering'],
    ['Hallucination', 'False statement that sounds convincing'],
  ],
  numbers: [
    ['Chinchilla rule', 'about 20 training tokens per parameter'],
    ['LoRA with rank 8, width 4096', '0.39% of the weights of the matrix'],
  ],
  rules: [
    'Try a better prompt before you fine-tune.',
    'Fine-tune for behavior, and use the prompt for facts.',
    'Voting over attempts helps only if the right answer is the most common one.',
    'An agent maximizes the reward you wrote, not the one you meant.',
    'Check names, numbers, dates and references.',
  ],
} satisfies Cheatsheet
