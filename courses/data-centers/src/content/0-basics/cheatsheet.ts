import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'what-a-data-center-is': 'A data center is a building that keeps computers powered, cool, connected and safe.',
    'kinds-of-data-centers': 'Ask who owns the building and who owns the computers, and you know the kind.',
    'electricity-from-scratch': 'High voltage needs less current, so less power is lost as heat in the wires.',
    'heat-from-scratch': 'Cooling never destroys heat. It only moves heat to a colder place.',
  },
  formulas: [
    ['P = V \\times I', 'Power from voltage and current'],
    ['I = P / V', 'Current that a machine draws'],
    ['P_{\\text{loss}} = I^2 R', 'Heat made in a wire with resistance $R$'],
    ['Q = 4.18 \\times F \\times \\Delta T', 'Heat in kW carried by $F$ liters of water per second that warm by $\\Delta T$ degrees'],
  ],
  terms: [
    ['Server', 'A computer without a screen that works for other computers'],
    ['Rack', 'A steel cabinet that holds servers'],
    ['Enterprise', 'Your building and your computers'],
    ['Colocation', 'Building of a landlord and your computers'],
    ['Cloud', 'Building and computers of a provider, rented by the hour'],
    ['Hyperscale', 'The very large sites of the largest internet companies'],
    ['Edge', 'A very small site close to its users'],
    ['Chiller', 'A large refrigerator that pushes heat uphill'],
  ],
  numbers: [
    ['Kettle', '2 kW'],
    ['Rack of AI servers', '120 kW, or 60 kettles'],
    ['Conventional data center', '10 to 25 MW'],
    ['Large AI site', '100 MW or more'],
    ['Light in fiber', '200 km per millisecond'],
    ['Water compared with air', '3,500× more heat per liter'],
    ['Evaporating compared with warming by 10 °C', '58× more heat'],
  ],
  rules: [
    'Power comes in, computing happens, heat goes out.',
    'Twice the current gives four times the heat in the wire.',
    'Watts say how fast energy is used, and watt-hours say how much was used.',
    'If the cooling water is warmer than the outside air, the heat leaves by itself.',
  ],
} satisfies Cheatsheet
