import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'searching-for-a-prompt': 'A model writes prompts, a test set scores them, and the scores guide the next ones.',
    'evolving-prompts': 'Keep the best prompt for each task, because variety prevents getting stuck.',
    'optimizing-a-pipeline': 'Improve the weakest step, and score the end of the pipeline.',
    'designing-agents': 'An agent is code and text, so a model can design one.',
  },
  formulas: [
    ['P = s_1 \\times s_2 \\times s_3', 'Success of a pipeline whose steps succeed with chances $s_1$, $s_2$ and $s_3$ and must all work'],
  ],
  terms: [
    ['Held-out set', 'Examples that the search never sees'],
    ['Pareto front', 'The candidates that nobody else beats everywhere'],
    ['Signature', 'What goes into a step and what comes out'],
    ['Meta agent', 'An agent whose task is to design other agents'],
  ],
  numbers: [
    ['OPRO, PaLM 2-L on GSM8K', '34.0% with no text, 71.8% with "step by step", 80.2% with the found prompt'],
    ['GEPA against reinforcement learning', '6% better with up to 35 times fewer attempts'],
  ],
  rules: [
    'Report the score on examples that the search never saw.',
    'Search again when the model changes.',
    'Let the search read logs, not only scores.',
    'Choose the search space on purpose. Large ones surprise and small ones rarely fail.',
  ],
} satisfies Cheatsheet
