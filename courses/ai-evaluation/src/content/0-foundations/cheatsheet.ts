import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'what-evaluation-is-for': 'An evaluation is evidence for a decision, so start with the decision.',
    'anatomy-of-an-eval': 'A score belongs to the model and the whole test setup together.',
    'from-score-to-claim': 'A score is a fact about some questions, and a bigger claim needs more evidence.',
    'a-short-history-of-benchmarks': 'Benchmarks are born hard, get solved and are replaced by harder ones.',
  },
  terms: [
    ['Item', 'One question or task in an evaluation'],
    ['Grader', 'The rule, program or person that decides whether an answer is right'],
    ['Metric', 'The way results on single items are combined into a score'],
    ['Construct', 'The thing you want to measure but cannot see directly'],
    ['Validity', 'How well the evidence supports the claim you make from a score'],
    ['Saturation', 'Top scores are so high that the test cannot tell systems apart'],
    ['Contamination', 'Test questions or close copies were in the training data'],
    ["Goodhart's law", 'A measure that becomes a target stops being a good measure'],
  ],
  numbers: [
    ['LLaMA 65B on MMLU in three programs, 2023', '48.8% to 63.7%'],
    ['LLaMA-2-13B, only the formatting changed', 'up to 76 points'],
    ['MMLU questions with an error, estimate', '6.49%'],
    ['GPT-3 on MMLU at release, 2020', '43.9%, guessing 25%'],
    ['Claude 2 on SWE-bench at release, 2023', '1.96%'],
    ['Experts on GPQA', '65%'],
    ['Skilled people from other fields on GPQA', '34%'],
  ],
  rules: [
    'Skip the test if no possible score would change what you do.',
    'Read at least 30 answers with their grades before you trust a score.',
    'Compare two scores only when items, prompt, settings, grader and metric match.',
    'Fix a claim that is too big by collecting more evidence or by saying less.',
    'Check the headroom, the publication date and the answer key before you use a benchmark.',
  ],
} satisfies Cheatsheet
