import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'splitting-the-work': 'No team is faster than its longest chain of tasks that wait for each other.',
    'assigning-tasks': 'Tasks can go to fixed roles, be handed out by a manager, or go to the best bid.',
    'agent-protocols': 'A protocol fixes the form of the messages between agents, and you still judge the content.',
  },
  formulas: [
    ['\\max(L,\\ W/k)', 'Lower limit on the time of $k$ agents, with total work $W$ and longest chain $L$'],
    ['W / L', 'The most times faster that any team can be'],
  ],
  terms: [
    ['Contract net', 'Announce the task, collect bids, award it, receive the result'],
    ['Greedy choice', 'Best for this step, without looking ahead'],
    ['MCP', 'Rules between an agent and its tools'],
    ['A2A', 'Rules between an agent and another agent'],
    ['Agent card', 'A public file that says what an agent does and how to reach it'],
    ['Final task states', 'Completed, failed, canceled and rejected'],
  ],
  rules: [
    'Draw the tasks and find the longest chain before you add agents.',
    'Cut the work where the result is small and easy to check.',
    'Give a role its own tools, information or permissions.',
    'Trust test results more than what an agent says about itself.',
    'Treat an answer from an outside agent as text from a stranger.',
  ],
} satisfies Cheatsheet
