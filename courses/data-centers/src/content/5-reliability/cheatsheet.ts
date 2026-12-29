import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'counting-the-nines': 'Each extra nine cuts downtime to a tenth, and a spare counts only if the same event cannot break both.',
    'redundancy-and-tiers': 'Tier III lets you repair any part without stopping, and Tier IV also survives any single surprise.',
    'how-outages-happen': 'A small trigger becomes a large outage when it meets a fault that was already there.',
    fire: 'A fire needs heat, oxygen and something to burn, and every tool takes away at least one.',
    'physical-security': 'Layers buy minutes, and an early alarm makes those minutes count.',
  },
  formulas: [
    ['D = (1 - A) \\times 8760', 'Hours of downtime per year at availability $A$'],
    ['A_{\\text{row}} = A_1 \\times A_2 \\times \\dots', 'Parts in a row, where all must work'],
    ['A_{\\text{pair}} = 1 - (1 - A)^2', 'Two equal parts side by side, if they fail independently'],
  ],
  terms: [
    ['N, N+1, 2N', 'Exactly enough, one extra, two complete sets'],
    ['Single point of failure', 'One part that takes everything down when it breaks'],
    ['Shared cause', 'One event that breaks several parts at once'],
    ['Availability zone', 'Data centers with their own power, cooling and network'],
    ['Postmortem', 'A report on what happened, why, and what will change'],
    ['Aspirating smoke detector', 'Sucks in air and finds smoke before you can see it'],
    ['Thermal runaway', 'A hot battery cell that heats itself and its neighbors'],
    ['Least privilege', 'Only the access that the job needs, for as long as it needs it'],
  ],
  numbers: [
    ['Downtime at 99.9%', '8.8 hours per year'],
    ['Downtime at 99.99%', '53 minutes per year'],
    ['Downtime at 99.999%', '5.3 minutes per year'],
    ['Outages that matter caused by power (2025)', '45%'],
    ['Operators who see human error in their large outages (2026)', '92%'],
    ['Oxygen in air, and after an inert gas release', '21% and about 12%'],
    ['Strasbourg, from first alarm to whole building on fire', 'under 1.5 hours'],
  ],
  rules: [
    'Ask what a spare shares with the part it replaces.',
    'A Tier says what a site can lose. It does not promise a number of nines.',
    'Put no more than a minority of the copies in one building.',
    'Keep asking why until you reach something you can repair.',
    'Gas stops flames, but a lithium-ion battery also needs cooling.',
  ],
} satisfies Cheatsheet
