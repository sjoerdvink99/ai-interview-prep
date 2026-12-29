import { hasGoal, isComplete, type LessonRef } from '../progress'
import { setGoals, useProgress } from '../progressStore'
import { Check } from './Check'

export function Checkpoint({ lesson, hint }: { lesson: LessonRef; hint: string }) {
  const progress = useProgress()
  const ticked = lesson.goals.map((_, i) => hasGoal(progress, lesson, i))
  const done = isComplete(progress, lesson)
  return (
    <section className={`checkpoint ${done ? 'is-done' : ''}`}>
      <header>
        <h2>Checkpoint</h2>
        <p>{hint}</p>
      </header>
      <ul>
        {lesson.goals.map((goal, i) => (
          <li key={goal}>
            <button onClick={() => setGoals(lesson, [i], !ticked[i])} aria-pressed={ticked[i]}>
              <Check done={ticked[i]} />
              <span>{goal}</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        className="button"
        onClick={() =>
          setGoals(
            lesson,
            lesson.goals.map((_, i) => i),
            !done,
          )
        }
      >
        {done ? 'Mark as not done' : 'Mark lesson complete'}
      </button>
    </section>
  )
}
