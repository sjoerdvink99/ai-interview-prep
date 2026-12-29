import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'benchmark-versus-usefulness': 'A benchmark tests the model alone, but usefulness depends on the whole chain.',
    'human-ai-teams': 'A team beats both members only if the person knows when to trust the AI.',
    'randomized-studies': 'Let chance decide who gets the AI, or you measure who chose it.',
    'monitoring-after-release': 'Quality can fall while the model stays the same, because the requests change.',
  },
  formulas: [
    ['1 - (1 - p)^n', 'Chance to see a failure with rate $p$ at least once in $n$ conversations'],
    ['3/n', 'Rough upper limit on the failure rate after $n$ conversations without a failure, with 95% confidence'],
  ],
  terms: [
    ['Complementarity', 'The team does better than the person alone and the AI alone'],
    ['Overreliance', 'Following the AI when it is wrong'],
    ['Underreliance', 'Ignoring the AI when it is right'],
    ['Confounder', 'Something that affects both who uses the AI and how well it goes'],
    ['Unit of assignment', 'The thing you flip the coin for, such as a person or a task'],
    ['Drift', 'A slow change in what people ask or in how well the system does'],
  ],
  numbers: [
    ['Relevant illness named, models alone', '94.9%'],
    ['Relevant illness named, people using models', 'less than 34.5%'],
    ['Developers expected with AI, early 2025', '24% faster'],
    ['Developers measured with AI, early 2025', '19% slower'],
    ['Seeing a 1 in 10,000 failure in 10,000 chats', '63%'],
  ],
  rules: [
    'Put a person in the test when a person is part of the claim.',
    'Compare the team with the person alone, the AI alone and the best of the two.',
    'Include cases where the AI is wrong when you study reliance.',
    'Measure whether AI helped, because people misjudge it.',
    'Track quality per type of request and audit a random sample by hand.',
  ],
} satisfies Cheatsheet
