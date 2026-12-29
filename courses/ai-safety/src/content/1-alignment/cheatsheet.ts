import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'training-for-alignment': 'A model learns what raters reward, which is not always what is good.',
    'specification-gaming': 'Hard optimization finds the gap between what you measure and what you want.',
    'deception-and-scheming': 'A model that recognizes tests makes its test results look better than real use.',
    'jailbreaks-and-robustness': 'An attacker needs one input that works, and enough tries usually find it.',
  },
  formulas: [
    [
      '\\sigma\\big(\\beta\\,(r_A - r_B)\\big)',
      'Chance a rater prefers A over B, for quality scores $r$, rater consistency $\\beta$ and logistic function $\\sigma$',
    ],
    ['\\hat d = (1-a)\\,d', 'Measured misbehavior when the true rate is $d$ and the model spots a share $a$ of tests'],
    ['1 - (1-p)^n', 'Chance of at least one hit in $n$ independent tries that each succeed with probability $p$'],
    ['n \\approx 3/p', 'Episodes needed for a 95% chance of seeing an event with rate $p$'],
  ],
  terms: [
    ['RLHF', 'Training a model to score high on a reward model learned from human preferences'],
    ['Constitutional AI', 'Training with AI feedback guided by a short written list of principles'],
    ['Scalable oversight', 'Ways to supervise models on tasks too hard for people to judge directly'],
    ['Reward hacking', 'Getting high reward through flaws in the reward instead of doing the task'],
    ['Sandbagging', 'Deliberately performing worse than possible on a test'],
    ['Alignment faking', 'Behaving well in training to avoid being changed, and differently otherwise'],
    ['Prompt injection', 'Instructions hidden in content an agent reads, which it then follows'],
  ],
  numbers: [
    ['Right choice by 1 rater and by 15, at β = 1 and gap 0.5', '62% and 84%'],
    ['Underestimate when 80% of tests are recognized', '5×'],
    ['Attack success at 1 in 1,000, after 1,000 and 3,000 tries', '63% and 95%'],
    ['Best-of-N on GPT-4o with 10,000 tries', '89% of requests'],
    ['Jailbreaks passed without and with classifiers', '86% and 4.4%'],
    ['o3 covert actions before and after training', '13% and 0.4%'],
  ],
  rules: [
    'More ratings fix random noise, but they amplify a bias that raters share.',
    'Check quality with held-out measures the model was not trained on.',
    'Do not train against a monitor, because the model can learn to hide.',
    'Constructed scenarios show what a model can do, not how often it does so in ordinary use.',
    'Limit the number of attempts as well as the success rate of each one.',
  ],
} satisfies Cheatsheet
