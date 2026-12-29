import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'testing-before-opening': 'Test one machine, then one system, then the whole building at full load with the grid cut.',
    monitoring: 'An alarm should mean that a person must act. Behind a flood of alarms there is often one cause.',
    'maintenance-and-people':
      'One chair filled day and night takes about five people. Padlocks and written steps keep them and the building safe.',
    'capacity-planning': 'A hall is full when its first supply runs out. Order more one delivery time before that day.',
  },
  formulas: [
    ['\\text{people} = \\frac{168 \\times \\text{seats}}{\\text{hours one person covers}}', 'Staff needed to keep seats filled all week'],
    ['\\text{months left} = \\frac{\\text{capacity} - \\text{use}}{\\text{growth per month}}', 'When a hall is full'],
    ['\\text{order in} = \\text{months left} - \\text{lead time}', 'When to order. Below zero means you are late'],
  ],
  terms: [
    ['Load bank', 'Heaters that stand in for computers during a test'],
    ['Integrated systems test', 'The whole building runs while faults are made on purpose'],
    ['BMS', 'Building management system. Runs pumps, fans and chillers'],
    ['DCIM', 'Data center infrastructure management. Tracks racks, power and space'],
    ['Alarm flood', 'More alarms than one person can handle'],
    ['Lockout', 'Your own padlock on the switch while you work'],
    ['Stranded capacity', 'Supply you paid for but cannot use, because something else ran out'],
    ['Lead time', 'From ordering something to having it ready'],
  ],
  numbers: [
    ['Test levels', '5'],
    ['Alarm flood', 'more than 10 in 10 minutes'],
    ['Hours in a week', '168'],
    ['People per seat, day and night', 'about 5'],
    ['Staff in a typical large data center in Virginia', 'about 50'],
    ['Outages where staff skipped a procedure, named by', '59% of operators (Uptime, 2026)'],
  ],
  rules: [
    'Test the whole building at full load, not only its parts.',
    'No action, no alarm.',
    'Look for the cause that explains all the other alarms.',
    'Only the person who placed a lock takes it off.',
    'Plan with the highest hour, not the average.',
  ],
} satisfies Cheatsheet
