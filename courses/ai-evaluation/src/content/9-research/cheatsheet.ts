import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'designing-your-own-eval': 'Work backward from the sentence you want to be able to write.',
    'error-analysis': 'Reading the failures one by one is the cheapest way to learn what a score means.',
    'reading-an-eval-paper': 'Find the claim, look at the items early and check every step between them.',
    'open-problems': 'Many open problems are about what scores mean, and more scores do not solve that.',
  },
  terms: [
    ['Target sentence', 'The claim you hope to make, written before you have results'],
    ['Pilot', 'A small first version that tests the method'],
    ['Preregistration', 'Publishing your plan with a date before you collect data'],
    ['Open notes', 'Free descriptions of failures, made before you have categories'],
    ['Codebook', 'The list of causes, each with a definition and an example'],
    ['Test failure', 'A case counted as wrong because of the question or the grader'],
    ['Fatal flaw', 'A problem that breaks the claim even if everything else is right'],
  ],
  numbers: [
    ['Benchmarks that define the skill', '78.2% of 445'],
    ['Benchmarks that argue why the test measures it', '53.4% of 445'],
    ['Benchmarks with a human baseline', '32.4% of 445'],
    ['Benchmarks with uncertainty or statistical tests', '16.0% of 445'],
    ['Example, true share behind 10 of 30 failures', 'about 16% to 50%'],
  ],
  rules: [
    'Name the population, system, change in outcome, baseline and conditions in your claim.',
    'Stop if the gap you can detect is larger than the smallest difference that matters.',
    'Run each question several times if questions are expensive, and add questions if they are cheap.',
    'Sample failures at random, and read about 20 correct answers too.',
    'Correct a grading rule for all models, then grade them all again.',
  ],
} satisfies Cheatsheet
