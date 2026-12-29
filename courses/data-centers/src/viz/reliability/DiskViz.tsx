import { Flow, type FlowNode } from '@core/viz/Flow'
import { C } from '@core/viz/Plane'

const NODES: FlowNode[] = [
  {
    name: 'On the list',
    value: 'counted in',
    detail: 'Every disk has a serial number and a place on a list from the day it arrives.',
    color: C.violet,
  },
  {
    name: 'Erased',
    value: 'cleared or purged',
    detail: 'Software overwrites the disk, or destroys the key that its data was locked with. Someone checks that it worked.',
    color: C.blue,
  },
  {
    name: 'Locked away',
    value: 'waiting',
    detail: 'A broken disk that cannot be erased waits in a locked room. It never leaves the site in one piece.',
    color: C.amber,
  },
  {
    name: 'Destroyed',
    value: 'crushed or shredded',
    detail: 'A machine bends the disk until it is useless, or cuts it into small pieces.',
    color: C.rose,
  },
  {
    name: 'Off the list',
    value: 'counted out',
    detail: 'The serial number is ticked off. If the numbers do not match, someone has to go looking.',
    color: C.aqua,
  },
]

export function DiskViz() {
  return <Flow nodes={NODES} caption="The last journey of a disk. The list at the start and at the end matters as much as the shredder." />
}
