import { Flow } from '@core/viz/Flow'
import { C } from '@core/viz/Plane'

const NODES = [
  {
    name: 'Capacitor',
    value: 'under a second',
    detail: 'Stores a little energy and gives it back at once. It sits in the power supply, so the swing never leaves the rack.',
    color: C.aqua,
  },
  {
    name: 'Power floor',
    value: 'seconds',
    detail: 'The GPU is told never to drop below a set power. It burns the difference as heat, so this one costs energy.',
    color: C.rose,
  },
  {
    name: 'Slow start and stop',
    value: 'minutes',
    detail:
      'Software raises the power limit bit by bit when a job starts, and lowers it bit by bit when the job ends. Power plants get time to follow.',
    color: C.violet,
  },
  {
    name: 'Site battery',
    value: 'seconds to hours',
    detail:
      'Rows of battery containers outside. They cover big swings, a job that stops without warning, and short requests from the grid to use less.',
    color: C.blue,
  },
]

export const SmoothingToolsViz = () => (
  <Flow nodes={NODES} caption="Four tools, from the fastest to the slowest kind of swing. Most large sites need more than one." />
)
