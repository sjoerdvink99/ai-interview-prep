import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'predicting-the-next-word': 'A language model gives every possible next word a probability.',
    tokenization: 'Text is cut into pieces from a fixed list, and the model only sees their numbers.',
    embeddings: 'Every token becomes a vector, and directions between vectors carry meaning.',
    'generating-text': 'The model gives probabilities, and a sampling rule picks the word.',
  },
  formulas: [
    ['p(w \\mid c) = \\frac{\\text{count}(c, w)}{\\text{count}(c)}', 'Counting model for word $w$ after context $c$'],
    ['\\mathbf{e}_t = \\mathbf{1}_t^\\top W_E', 'Embedding of token $t$, row $t$ of the table $W_E$'],
  ],
  terms: [
    ['Context', 'The text the model looks at to predict'],
    ['Token', 'Piece of text from a fixed list'],
    ['Byte pair encoding', 'Building tokens by gluing the most frequent pair, again and again'],
    ['Greedy', 'Always picking the most likely token'],
    ['Temperature', 'Knob that makes the choice careful or bold'],
    ['Top-k', 'Keep only the k most likely tokens'],
    ['Top-p', 'Keep the smallest group that covers probability p'],
  ],
  numbers: [
    ['1,000 tokens', 'about 750 English words'],
    ['GPT-2 vocabulary', '50,257 tokens'],
  ],
  rules: [
    'Likely text is not the same as true text.',
    'Models see tokens, so do not trust them to count letters.',
    'Use a temperature near 0 when there is one right answer.',
  ],
} satisfies Cheatsheet
