import { Flow, type FlowNode } from '@core/viz/Flow'
import { C } from '@core/viz/Plane'

const NODES: FlowNode[] = [
  {
    name: 'The region failed',
    value: 'what we saw',
    detail: 'Services in all three buildings stopped, although two of the buildings were healthy.',
    color: C.rose,
  },
  {
    name: 'The database stopped',
    value: 'why?',
    detail: 'It had one copy left and needs two. Many other services ask this database before they do anything.',
    color: C.violet,
  },
  {
    name: 'Two copies shared a building',
    value: 'why?',
    detail: 'The rule was one copy in each building. In Paris the copies were placed wrongly.',
    color: C.violet,
  },
  {
    name: 'Nobody had checked',
    value: 'why?',
    detail: 'Everything worked as long as building 1 worked, so the mistake stayed hidden. This step is our reading of the report.',
    color: C.amber,
  },
  {
    name: 'Check every region',
    value: 'the repair',
    detail:
      'Google started an audit of where the copies live in all its regions. It also looked at the risk of leaks and at trays that catch drips.',
    color: C.aqua,
  },
]

export function WhysViz() {
  return (
    <Flow
      nodes={NODES}
      caption="Asking why, step by step, on the Paris outage. The chain ends at something you can repair, never at a person."
    />
  )
}
