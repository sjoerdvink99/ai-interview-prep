import { Timeline } from '../viz/Timeline'

export function TimelinePage() {
  return (
    <div className="lesson wide">
      <header className="lesson-header">
        <p className="eyebrow">Reference</p>
        <h1>Timeline</h1>
        <p className="lede">
          A decade of AI safety research, company frameworks, government policy and law, including dates already fixed for the years ahead.
          Pick a period, hover or click an event, and follow the link to the lesson that explains it.
        </p>
      </header>
      <Timeline />
    </div>
  )
}
