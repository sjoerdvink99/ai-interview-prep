import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'types-of-validity': 'A test is never valid by itself, only valid for a certain claim.',
    shortcuts: 'A model can be right for the wrong reason, and only a changed test shows it.',
    contamination: 'If a model saw the test in training, its score mixes skill with memory.',
    'saturation-and-gaming': 'A test stops working when scores hit the ceiling or people optimize for it.',
    'auditing-gsm8k': 'GSM8K is valid for grade school math questions, not for reasoning in general.',
  },
  formulas: [
    ['c + (1 - c)\\,s', 'Score of a model with real skill $s$ that remembers a share $c$ of the test'],
    ['c = \\frac{\\text{score} - s}{1 - s}', 'Share remembered, if memory explains the whole gap with new questions'],
  ],
  terms: [
    ['Content validity', 'The test covers the whole skill'],
    ['Criterion validity', 'The score agrees with something you already trust'],
    ['Construct validity', 'The score measures this skill and not another'],
    ['External validity', 'The result holds in other settings'],
    ['Consequential validity', 'Using the score has acceptable effects'],
    ['Partial-input check', 'Testing with part of the question removed'],
    ['Canary string', 'A unique code in a dataset that makes copies easy to find'],
  ],
  numbers: [
    ['SNLI accuracy without the first sentence', 'about 67%'],
    ['Drop from GSM8K to GSM1k, a new similar set', 'up to 8 points'],
    ['Win rate of one model, short or long answers', '22.9% to 64.3%'],
    ['Win rate range after a length correction', '41.9% to 51.6%'],
    ['GPT-4 on GSM8K, 2023', '92%'],
  ],
  rules: [
    'Run the partial-input check on every dataset you build or use.',
    'Use questions from another source, because a held-out split keeps the same shortcuts.',
    'Compare with people before you call a drop on new questions contamination.',
    'Suspect gaming when a gain does not show up on another test of the same skill.',
    'Keep some questions private and record when each one was written.',
  ],
} satisfies Cheatsheet
