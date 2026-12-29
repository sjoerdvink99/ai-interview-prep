export interface Task {
  id: string
  minutes: number
  needs: readonly string[]
}

export interface Slot {
  id: string
  agent: number
  start: number
  end: number
}

export const JOB: readonly Task[] = [
  { id: 'plan', minutes: 2, needs: [] },
  { id: 'search 1', minutes: 4, needs: ['plan'] },
  { id: 'search 2', minutes: 4, needs: ['plan'] },
  { id: 'search 3', minutes: 4, needs: ['plan'] },
  { id: 'search 4', minutes: 4, needs: ['plan'] },
  { id: 'check', minutes: 3, needs: ['search 1', 'search 2', 'search 3', 'search 4'] },
  { id: 'write', minutes: 3, needs: ['check'] },
]

export const totalWork = (tasks: readonly Task[]) => tasks.reduce((sum, task) => sum + task.minutes, 0)

export function longestChain(tasks: readonly Task[]) {
  const finish = new Map<string, number>()
  for (const task of tasks) finish.set(task.id, Math.max(0, ...task.needs.map((id) => finish.get(id)!)) + task.minutes)
  return Math.max(...finish.values())
}

export function schedule(tasks: readonly Task[], agents: number, handoff = 0): Slot[] {
  const free = Array.from({ length: agents }, () => 0)
  const slots: Slot[] = []
  for (const task of tasks) {
    const inputs = slots.filter((slot) => task.needs.includes(slot.id))
    const starts = free.map((time, agent) => Math.max(time, ...inputs.map((input) => input.end + (input.agent === agent ? 0 : handoff))))
    const agent = starts.indexOf(Math.min(...starts))
    const start = starts[agent]
    free[agent] = start + task.minutes
    slots.push({ id: task.id, agent, start, end: free[agent] })
  }
  return slots
}

export const finishTime = (slots: readonly Slot[]) => Math.max(...slots.map((slot) => slot.end))

export type Assignment = readonly number[]

export const assignmentCost = (costs: readonly (readonly number[])[], agents: Assignment) =>
  agents.reduce((sum, agent, task) => sum + costs[task][agent], 0)

export function firstComeAssignment(costs: readonly (readonly number[])[]): Assignment {
  const taken: number[] = []
  for (const row of costs) {
    const open = row.map((_, agent) => agent).filter((agent) => !taken.includes(agent))
    taken.push(open.reduce((best, agent) => (row[agent] < row[best] ? agent : best)))
  }
  return taken
}

export const permutations = (items: readonly number[]): number[][] =>
  items.length ? items.flatMap((item) => permutations(items.filter((other) => other !== item)).map((rest) => [item, ...rest])) : [[]]

export const bestAssignment = (costs: readonly (readonly number[])[]): Assignment =>
  permutations(costs.map((_, i) => i)).reduce((best, option) =>
    assignmentCost(costs, option) < assignmentCost(costs, best) ? option : best,
  )
