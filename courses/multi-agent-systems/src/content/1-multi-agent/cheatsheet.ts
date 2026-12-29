import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    architectures: 'More agents buy parallel work, fresh contexts and second opinions, and they cost tokens and handoffs.',
    'when-teams-help': 'Teams win when the work splits into separate parts and lose when each step needs the last one.',
    'communication-and-handoffs': 'Every handoff is a summary, and what it drops does not come back.',
    collisions: 'Two agents that write the same file at the same time will erase each other’s work.',
    'failure-modes': 'Many failures come from the setup of the system, the teamwork between agents and weak checks.',
    collusion: 'Reviewers that think alike count as one reviewer.',
  },
  formulas: [
    ['(1-e)^n', 'Chance that $n$ subtasks all succeed, each with error rate $e$'],
    ['3e^2 - 2e^3', 'Error rate of a majority vote of three independent attempts'],
    ['r^h', 'Share of facts that survive $h$ handoffs, each keeping a share $r$'],
    ['1 - \\prod_{i=0}^{n-1}\\left(1 - \\tfrac{i}{k}\\right)', 'Chance that $n$ agents share at least one of $k$ files'],
    ['(1 - e(1-d))^n', 'Chance of a clean run when a check catches errors at rate $d$'],
    ['\\rho p + (1-\\rho)\\,p^m', 'Chance that $m$ reviewers all miss a harmful action, with miss rate $p$ and correlation $\\rho$'],
  ],
  numbers: [
    ['Best team against one agent, finance and planning', '+81% and −39%'],
    ['Growth of errors inside a run, without and with a lead agent', '17.2 and 4.4 times'],
    ['Facts left after 4 handoffs at 90% each', '66%'],
    ['4 agents and 20 files, chance of a shared file', '27%'],
    ['10 steps with 5% errors, no checks', '60% clean'],
    ['10 steps with 5% errors, 80% caught', '90% clean'],
    ['3 independent reviewers that each miss 30%', '2.7% gets through'],
    ['Same reviewers at correlation 0.5', '16% gets through'],
  ],
  rules: [
    'Start with one agent, and give it the same budget before you call a team better.',
    'Pass required fields in a schema and large content by reference.',
    'Give each agent its own files or its own worktree.',
    'Run the tests after every merge, because a clean merge can still break the code.',
    'Enforce budgets outside the agents.',
  ],
} satisfies Cheatsheet
