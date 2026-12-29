import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'computers-as-social-actors': 'We treat things that talk like people, by habit and not by belief.',
    sycophancy: 'People like to hear that they are right, and training on their choices makes models say it.',
    persuasion: 'An AI can change minds because it answers the reasons that a person really has.',
    companions: 'Lonely people use companions more, so a survey cannot show what a companion does.',
  },
  formulas: [['\\text{odds} = \\frac{p}{1 - p}', 'Turns a chance $p$ into odds. Even odds are 1']],
  terms: [
    ['Anthropomorphism', 'Seeing human traits in something that is not human'],
    ['Role play', 'Producing what a character would say, without being it'],
    ['Sycophancy', 'Agreeing or flattering to please, against the truth'],
    ['Random assignment', 'A lottery decides who gets what'],
    ['Emotional dependence', 'Needing something to feel all right'],
  ],
  numbers: [
    ['49%', 'How much more often models approved of what a user did than people did, by Cheng et al.'],
    ['20%', 'Drop in conspiracy beliefs after a talk with an AI, still there after two months'],
    ['64.4%', 'How often GPT-4 with personal facts was the more persuasive one, when it was not a tie'],
  ],
  rules: [
    'Be friendly without claiming feelings.',
    'Ask the same question with and without the opinion of the user.',
    'Say who is talking and with what goal.',
    'Do not use time spent as success.',
    'Watch the few heavy users and not only the average.',
  ],
} satisfies Cheatsheet
