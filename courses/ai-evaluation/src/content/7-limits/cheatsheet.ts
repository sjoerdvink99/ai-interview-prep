import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'uneven-abilities': 'What is hard for people is not always hard for AI, and the other way around.',
    'eliciting-full-ability': 'Success shows an ability, but failure is weak evidence that it is missing.',
    'models-that-know-they-are-tested': 'A test misleads when the model can spot it and also acts differently.',
    'predicting-new-tasks': 'Known scores predict a new one well only when the tasks are alike.',
  },
  terms: [
    ['Skill profile', 'A separate score for each skill'],
    ['Elicitation', 'Everything you do to get the best performance out of a model'],
    ['Scaffold', 'The code around a model that gives it tools, memory and steps'],
    ['Sandbagging', 'Doing worse than you can on purpose'],
    ['Evaluation awareness', 'The ability to tell that an input is a test'],
    ['AUC', 'The chance that a test gets a higher suspicion score than a real case'],
    ['Extrapolation', 'Predicting outside the range you have seen'],
  ],
  numbers: [
    ['GPT-4 decoding a cipher, likely text', '51%'],
    ['GPT-4 decoding a cipher, unlikely text', '13%'],
    ['Typical cost of fine-tuning', 'under 1% of original training'],
    ['AUC of guessing', '0.50'],
    ['AUC of Gemini 2.5 Pro at spotting tests, 2025', '0.83'],
    ['AUC of the study authors at the same task, 2025', '0.92'],
    ['Example, 10 digits at 90% and 98% each', '35% and 82%'],
  ],
  rules: [
    'Test the easy task too, because passing a hard one does not prove it.',
    'Write "did not" instead of "cannot", and list what you tried.',
    'Give both models the same tuning effort when you compare them.',
    'Build tests from real conversations, with permission and without private details.',
    'Give every prediction a range.',
  ],
} satisfies Cheatsheet
