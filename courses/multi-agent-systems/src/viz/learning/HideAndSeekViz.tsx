import { Flow, type FlowNode } from '@core/viz/Flow'
import { C } from '@core/viz/Plane'

const NODES: FlowNode[] = [
  {
    name: 'Chasing',
    value: 'phase 1',
    detail: 'Hiders run away and seekers run after them. Nobody uses the objects yet.',
    color: C.orange,
  },
  { name: 'Forts', value: 'phase 2', detail: 'Hiders push boxes together and lock them, so seekers cannot get in.', color: C.blue },
  { name: 'Ramps', value: 'phase 3', detail: 'Seekers move a ramp to the fort and jump over the wall.', color: C.orange },
  { name: 'Ramp defense', value: 'phase 4', detail: 'Hiders lock the ramps before the seekers may move.', color: C.blue },
  {
    name: 'Box surfing',
    value: 'phase 5',
    detail: 'Seekers climb on a box and move while standing on it. The researchers did not expect this.',
    color: C.orange,
  },
  { name: 'Surf defense', value: 'phase 6', detail: 'Hiders lock every box and ramp first, and build the fort after that.', color: C.blue },
]

export function HideAndSeekViz() {
  return (
    <Flow
      nodes={NODES}
      caption="Six phases of hide and seek between learning agents. Hiders are blue and seekers are orange. Source: Baker et al., 2019."
    />
  )
}
