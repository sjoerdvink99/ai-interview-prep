import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
    'transformers-and-switchgear': 'Turns of wire set the voltage, and only the breaker nearest to a fault should open.',
    'ups-and-batteries': 'The battery is a bridge of a few minutes between the grid and the generators.',
    generators: 'A generator is worth nothing until it starts, so it is tested every month under load.',
    'inside-the-rack': 'Two feeds protect a rack only if each can carry the whole load alone.',
    'power-swings': 'GPUs that train in step make the whole site swing, and storage fills the dips.',
  },
  formulas: [
    ['\\frac{V_2}{V_1} = \\frac{N_2}{N_1}', 'Voltage out of a transformer with $N_1$ turns in and $N_2$ turns out'],
    ['E = P \\times t', 'Battery energy for a load $P$ during a time $t$'],
    ['I = P / V', 'Current in a feed or a busbar'],
  ],
  terms: [
    ['Selectivity', 'Only the breaker closest to the fault opens'],
    ['Arc flash', 'Current that jumps through the air as an explosion of heat and light'],
    ['Double conversion', 'A UPS that turns all power into DC and back, with no gap at a power cut'],
    ['Transfer switch', 'Connects the site to the grid or to the generator'],
    ['Load bank', 'A large heater that gives a generator real work in a test'],
    ['Busbar', 'The thick copper bar that feeds every tray in a rack'],
    ['Power floor', 'A setting that keeps a GPU from drawing less than a chosen power'],
  ],
  numbers: [
    ['Gap of a UPS in bypass mode', 'under 10 ms'],
    ['Gap until the generators run', 'about 30 seconds'],
    ['Battery for 1 MW and 6 minutes', '11.3 t lead-acid, 2.8 t lithium-ion'],
    ['Diesel for 3 MW at full load', '759 liters an hour'],
    ['US limit on test hours', '100 hours a year'],
    ['Current of 1 MW', '18,500 A at 54 V, 1,250 A at 800 V'],
    ['Rhythm of training swings', '0.2 to 3 times a second'],
    ['Capacitors in a GB300 rack', '65 joules per GPU'],
  ],
  rules: [
    'Switch off, lock, drain and test before anyone touches the equipment.',
    'Keep each of two feeds below half of its limit.',
    'Test the whole chain from sensor to switch, not only the engine.',
    'A higher voltage needs less current and less copper.',
    'Look at power many times a second, because averages hide the swings.',
  ],
} satisfies Cheatsheet
