import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'learning-from-failure': 'A written lesson carries more than a score, if the lesson is true.',
    'building-skills': 'A stored program turns many steps into one, and new skills build on old ones.',
    'what-to-remember': 'Logs keep detail, routines help similar tasks, and advice helps many tasks.',
    'a-growing-playbook': 'Add and edit single items. Rewriting everything loses details.',
  },
  terms: [
    ['Reflection', 'A short written lesson about a failed attempt'],
    ['Skill', 'A stored procedure that can be used again'],
    ['Workflow', 'A routine with blanks'],
    ['Context collapse', 'A rewrite that shrinks the memory to an empty summary'],
  ],
  numbers: [
    ['Reflexion on HumanEval', '91%, against 80% for GPT-4 alone'],
    ['Skills from experts, 87 tasks', '33.9% to 50.5% solved'],
    ['Context collapse', '18,282 tokens and 66.7% to 122 tokens and 57.1%'],
  ],
  rules: [
    'Get feedback from outside before you write a lesson.',
    'Test a skill on a second case before you store it.',
    'Write advice that names a situation and an action.',
    'Load only the memories that fit the task.',
  ],
} satisfies Cheatsheet
