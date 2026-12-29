import { Flow } from '@core/viz/Flow'
import { C } from '@core/viz/Plane'

const NODES = [
  {
    name: 'Diesel',
    value: 'the default',
    detail: 'Starts in seconds and keeps its fuel in a tank next to the engine. The exhaust is dirty, so the hours are limited.',
    color: C.amber,
  },
  {
    name: 'Renewable diesel',
    value: 'same engine',
    detail:
      'Fuel made from plant oil or waste fat. It runs in many of the same engines and adds less carbon over its life. There is less of it to buy.',
    color: C.aqua,
  },
  {
    name: 'Gas engine',
    value: 'needs a pipe',
    detail:
      'Burns natural gas from a pipe, so no truck has to come. If the pipe fails, so does the backup. It suits sites that make their own power all day.',
    color: C.blue,
  },
  {
    name: 'Fuel cell',
    value: 'mostly trials',
    detail:
      'Turns hydrogen or gas into electricity without burning it. With hydrogen, what comes out is water. The hard part is getting and storing the hydrogen.',
    color: C.violet,
  },
  {
    name: 'Big battery',
    value: 'hours, not days',
    detail: 'Clean and instant. It can also help the grid on normal days. Bridging a full day takes a very large and costly one.',
    color: C.rose,
  },
]

export const BackupOptionsViz = () => (
  <Flow nodes={NODES} caption="Five ways to survive a long power cut. Click each one to see what it is good at and where it falls short." />
)
