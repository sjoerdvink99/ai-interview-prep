import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'learning-from-your-own-answers': 'Keep your correct solutions, train on them and repeat.',
    'judging-yourself': 'A model improves only as far as its judge can see.',
    'trial-and-error': 'Rewarding right answers makes good reasoning more frequent, and maybe not new.',
    'learning-while-working': 'A short training run during use helps, and good notes beat the raw text.',
  },
  formulas: [['A_i = r_i - \\bar{r}', 'Advantage of answer $i$, from its reward $r_i$ and the average reward $\\bar{r}$ of its group']],
  terms: [
    ['Rationalization', 'Show the answer and ask for the steps that lead to it'],
    ['Preference pair', 'Two answers with a mark for the better one'],
    ['Self-edit', 'Training data that a model writes for itself'],
    ['Catastrophic forgetting', 'New training wipes out old abilities'],
  ],
  numbers: [
    ['STaR on CommonsenseQA', '72.5%, against 73.0% for a model 30 times larger'],
    ['DeepSeek-R1-Zero on AIME 2024', '15.6% to 77.9%'],
    ['SEAL', '47.0% with its own notes, 33.5% with the raw text'],
  ],
  rules: [
    'A model learns nothing from problems it never solves. Add easier ones or a hint.',
    'Check progress with a judge that is not the model itself.',
    'Compare with the base model at many tries before you claim a new ability.',
    'Put knowledge that changes often into the context, not into the weights.',
  ],
} satisfies Cheatsheet
