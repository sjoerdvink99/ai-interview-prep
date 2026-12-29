import { C } from '@core/viz/Plane'
import { Flow } from '@core/viz/Flow'

const NODES = [
  { name: 'Servers', value: 'warm air', color: C.violet, detail: 'Air cools the servers in the hall and picks up their heat.' },
  {
    name: 'Coils',
    value: 'air to water',
    color: C.orange,
    detail: 'The warm air blows over pipes with water in them. The heat moves into the water.',
  },
  {
    name: 'Pipe',
    value: 'next door',
    color: C.orange,
    detail: 'Water carries the heat to a building beside the data center. Then it flows back cold and does the job of a chiller.',
  },
  {
    name: 'Heat pumps',
    value: '70 to 75 °C',
    color: C.amber,
    detail: 'Electric heat pumps filled with ammonia lift the heat to the temperature that the city network needs.',
  },
  {
    name: 'Homes',
    value: 'over 12,000',
    color: C.rose,
    detail: 'Hot water runs through pipes under the streets to radiators and taps. The plant can deliver about 45 MW.',
  },
]

export function OdenseViz() {
  return <Flow nodes={NODES} caption="The path of the heat from Meta's data center to homes in Odense, Denmark. Click each step." />
}
