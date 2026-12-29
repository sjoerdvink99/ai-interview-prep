import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'what-people-ask-for': 'People ask why this and not that, and they want a few causes chosen for them.',
    'kinds-of-explanations': 'Reasons explain one decision, a counterfactual says what to change, and rules explain the model.',
    'do-explanations-help': 'Explanations often make people agree more, whether the AI is right or wrong.',
    'explanations-you-can-check': 'An explanation helps when it makes the answer cheaper to check.',
  },
  terms: [
    ['Foil', 'The thing you expected and did not get'],
    ['Counterfactual', 'The change that would have led to another result'],
    ['LIME', 'A simple model that is right near one case'],
    ['SHAP', 'Divides the score fairly over the inputs'],
    ['Faithful', 'The explanation shows what the model really used'],
    ['Verifiable', 'Easy to check once you have it'],
  ],
  numbers: [
    ['10 to 3 of 27', 'Students who trusted a bad model, before and after LIME explanations'],
    ['36 points', 'Largest drop in accuracy from a cue that models almost never mentioned, by Turpin et al.'],
  ],
  rules: [
    'Find out what the person expected before you explain.',
    'Pick the explanation that fits what the person must do next.',
    'Measure whether people catch wrong answers.',
    'Put the evidence right next to the answer.',
    "Do not take a model's own story as proof.",
  ],
} satisfies Cheatsheet
