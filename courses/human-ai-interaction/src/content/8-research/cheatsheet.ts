import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'kinds-of-contributions': 'Say what the field has after your paper, and give the evidence that this kind needs.',
    'wizard-of-oz': 'A hidden person plays the machine, so you learn what people want before you build it.',
    'measuring-experience': 'Ask people how it was, and also measure what they did.',
    'designing-a-user-study': 'Make the comparison fair, mix the order, and decide everything in advance.',
    'evaluating-a-system': 'Write down the claim first, and then choose the evidence that fits it.',
    'simulated-participants': 'Simulated people are good for practice and cannot speak for real ones.',
  },
  terms: [
    ['Between subjects', 'Each person uses one version'],
    ['Within subjects', 'Each person uses all versions'],
    ['Counterbalance', 'Half of the people start with the other version'],
    ['NASA-TLX', 'Six questions about how demanding a task was'],
    ['Proxy task', 'A stand-in for the real task'],
    ['Wizard', 'The hidden person who plays the system'],
  ],
  numbers: [
    ['7 kinds', 'Empirical, artifact, method, theory, data set, survey, opinion'],
    ['4 strategies', 'Demonstration, usage, technical benchmark, heuristics'],
    ['60%, 73%, 80%', 'Same survey answer, for a simulation from facts, from rich data, and for the person two weeks later'],
  ],
  rules: [
    'Write the contribution in one sentence before you start.',
    'Limit the wizard to what you can build.',
    'Measure the thing you claim.',
    'Compare with something strong, and with your tool without the new part.',
    'Never call a model a participant.',
  ],
} satisfies Cheatsheet
