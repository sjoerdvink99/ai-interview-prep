import { Flow } from '@core/viz/Flow'
import { C } from '@core/viz/Plane'

const NODES = [
  {
    name: 'Plan',
    detail: 'Find every source that can feed the equipment. A data center often has two feeds, a battery and a generator.',
    color: C.blue,
  },
  {
    name: 'Switch off',
    detail: 'Disconnect the equipment from every one of those sources. A stop button alone does not count.',
    color: C.blue,
  },
  { name: 'Lock and tag', detail: 'Put a padlock on each open switch, and a tag that forbids anyone to close it.', color: C.rose },
  {
    name: 'Drain',
    detail: 'Release stored energy. Capacitors, parts that hold a charge, stay dangerous after the power is off.',
    color: C.amber,
  },
  { name: 'Test', detail: 'Try to start the equipment. Then measure that the voltage is really gone.', color: C.violet },
  { name: 'Work', detail: 'Only now is it safe to touch. Until the test is done, the parts must be treated as live.', color: C.aqua },
]

export const LockoutViz = () => (
  <Flow
    nodes={NODES}
    caption="Six steps before a worker touches electrical equipment, simplified from the US safety rules. Click each one."
  />
)
