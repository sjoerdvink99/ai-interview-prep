import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'from-chip-to-campus': 'Each level from chip to campus uses roughly ten times more power than the one below.',
    'power-delivery': 'Voltage goes down in steps, and each step turns a little power into heat.',
    cooling: 'Every watt becomes heat, and water carries far more heat than air.',
    'pue-and-efficiency': 'PUE shows how much energy the building adds, not how well the computers use theirs.',
    'failures-at-scale': 'One GPU rarely fails, but a cluster of thousands fails every few hours.',
    'building-one': 'Chips are most of the cost, while power and permits decide the date.',
  },
  formulas: [
    ['F = Q / (c \\times \\Delta T)', 'Flow a rack needs, where a cubic meter takes $c$ of heat per degree'],
    ['\\text{PUE} = E_{\\text{site}} / E_{\\text{IT}}', 'Energy of the site per unit of computer energy'],
    ['\\text{WUE} = \\text{liters} / E_{\\text{IT}}', 'Water used on the site per kWh of the computers'],
    ['M = M_{\\text{GPU}} / N', 'Time between failures of a cluster of $N$ GPUs'],
    ['T_{\\text{best}} = \\sqrt{2 \\times S \\times M}', 'Best time between saves when one save takes $S$'],
  ],
  numbers: [
    ['Server with 8 H100 GPUs', '10.2 kW'],
    ['GB200 NVL72 rack', 'about 120 kW'],
    ['Practical limit of air cooling', 'about 50 kW per rack'],
    ['Site with 100,000 H100 GPUs', 'about 180 MW'],
    ['Power that reaches the chips', '75 to 85%'],
    ['PUE, best fleets and world average', '1.1 and 1.54'],
    ['Llama 3 run on 16,384 GPUs', 'a failure every 3 hours'],
    ['Site with its computers', '$38 to 60 billion per GW'],
  ],
  rules: [
    'Size a site by its power, and its bill and footprint by its energy.',
    'Count the whole server, the network and the cooling, not only the GPUs.',
    'Batteries cover the seconds until the generators run.',
    'Use the warmest cooling water that still keeps the chips safe.',
    'Train where power is plentiful, and serve live conversations nearby.',
  ],
} satisfies Cheatsheet
