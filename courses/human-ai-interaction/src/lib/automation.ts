import { range } from '@core/lib/math'

const TASKS = 20
const HARDEST_MINUTES = 6

export const minutesFor = (task: number) => 1 + ((HARDEST_MINUTES - 1) * task) / (TASKS - 1)

export const TASK_LIST = range(TASKS).map((task) => ({ task, minutes: minutesFor(task) }))

export function leftForPerson(automated: number) {
  const left = TASK_LIST.slice(automated)
  const minutes = left.reduce((sum, { minutes: m }) => sum + m, 0)
  return { tasks: left.length, minutes, averageMinutes: left.length ? minutes / left.length : 0, practice: left.length / TASKS }
}
