import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'energy-per-query': 'The energy of an answer is server power divided by speed, times the length of the answer.',
    'training-and-lifetime-energy': 'Training is paid once, and the use of a popular model soon costs more.',
    'the-grid': 'A grid is built for its busiest hour, so a flexible data center is easier to connect.',
    carbon: 'Emissions are energy times the carbon intensity of the grid, plus the carbon of making the hardware.',
    water: 'Data centers use water on site, and power plants use more to make their electricity.',
    'chips-and-materials': 'The scarcest link in the supply chain sets how many AI chips the world can make.',
    'capital-and-the-gpu-hour': 'Most of the cost of a GPU-hour is the machine and the interest, and little of it is electricity.',
    'efficiency-and-rebound': 'The total can rise while each answer takes less energy, because people ask for more.',
  },
  formulas: [
    ['E = \\frac{P \\times \\text{PUE}}{s} \\times n', 'Energy of an answer of $n$ tokens, at server power $P$ and $s$ tokens per second'],
    ['t = \\frac{E_{\\text{train}}}{q \\times E}', 'Days until $q$ answers a day have used as much energy as training'],
    ['\\text{CO}_2\\text{e} = E \\times I', 'Emissions of energy $E$ on a grid with carbon intensity $I$'],
    ['W = E \\times \\text{WUE} + E \\times \\text{PUE} \\times w', 'Water on site and at power plants that use $w$ liters per kWh'],
    ['A = \\frac{K \\times r}{1 - (1 + r)^{-L}}', 'Yearly payment for a price $K$ at interest $r$ over $L$ years'],
    ['v = \\frac{1}{1 - g} - 1', 'Growth in use that cancels a yearly saving $g$'],
  ],
  numbers: [
    ['Median Gemini text prompt, 2025', '0.24 Wh'],
    ['Training the Llama 3.1 family, GPUs only', '27.5 GWh'],
    ['1 GW for a year', '8.76 TWh'],
    ['All data centers, 2024', '415 TWh, 1.5% of electricity'],
    ['Grid carbon for hydro, EU, US and coal', '30, 210, 380 and 700 g/kWh'],
    ['US water on site and at power plants, 2023', '0.36 and 4.5 L/kWh'],
    ['One GPU-hour, always busy', 'about $2.90'],
    ['Electricity share of a GPU-hour', '5 to 10%'],
  ],
  rules: [
    'Find out what a number counts before you compare it.',
    'For carbon, ask whether clean contracts are already subtracted.',
    'For water, ask whether it was taken or used up.',
    'Keep GPUs busy, because an idle GPU still costs money.',
    'Efficiency alone does not limit the total.',
  ],
} satisfies Cheatsheet
