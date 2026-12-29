import { C } from '@core/viz/Plane'
import { Flow } from '@core/viz/Flow'

const NODES = [
  {
    name: 'Cooling unit',
    value: '20 °C out',
    color: C.blue,
    detail: 'A big box with fans and a coil of cold pipes. Hot air goes in at the top, passes the coil and comes out cold.',
  },
  {
    name: 'Under the floor',
    value: '20 °C',
    color: C.blue,
    detail: 'The fans push the cold air into the space under a raised floor. It rises through floor tiles with holes in them.',
  },
  {
    name: 'Cold aisle',
    value: '20 °C',
    color: C.blue,
    detail: 'The tiles sit in the aisle that the fronts of the servers face. This aisle fills with cold air.',
  },
  {
    name: 'Server',
    value: '+12 °C',
    color: C.violet,
    detail: 'Small fans inside each server pull the cold air in at the front, over the hot chips, and push it out at the back.',
  },
  {
    name: 'Hot aisle',
    value: '32 °C',
    color: C.rose,
    detail:
      'The backs of two rows face each other, so all the hot air lands in the same aisle. From there it rises and returns to the unit.',
  },
]

export function AirLapViz() {
  return <Flow nodes={NODES} caption="One lap of the air through a data hall. The temperatures are an example. Click each stop." />
}
