import { isComplete, type LessonId } from './progress'
import { useProgress } from './progressStore'

export function useCompletion() {
  const progress = useProgress()
  const isDone = (lesson: LessonId) => isComplete(progress, lesson)
  const share = (list: readonly LessonId[]) => (list.length ? list.filter(isDone).length / list.length : 0)
  return { isDone, share }
}
