import { useMemo, useState } from 'react'
import { href } from '@core/router'
import { ERAS, EVENTS, THEMES, TODAY, eventKey, formatDate, isScheduled, toYear, type Event, type Theme } from '../lib/events'
import { findLesson } from '../curriculum'
import { Segmented } from '@core/viz/Figure'

const W = 880
const LANE = 96
const PAD = { left: 112, right: 24, top: 18, bottom: 34 }
const THEME_IDS = Object.keys(THEMES) as Theme[]

const MONTH_TICKS = ['Jan', 'Apr', 'Jul', 'Oct']

function scaleFor(from: number, to: number) {
  return (y: number) => PAD.left + ((y - from) / (to - from)) * (W - PAD.left - PAD.right)
}

function ticksFor(from: number, to: number): [number, string][] {
  if (to - from <= 1.01) return MONTH_TICKS.map((m, i) => [from + (i * 3) / 12, `${m} ${from}`])
  const out: [number, string][] = []
  for (let t = Math.ceil(from); t <= to; t += 1) out.push([t, String(t)])
  return out
}

function Detail({ event }: { event: Event }) {
  const [moduleId, lessonId] = event.lesson?.split('/') ?? []
  const lesson = moduleId ? findLesson(moduleId, lessonId) : undefined
  return (
    <div className="field-detail" style={{ '--accent': THEMES[event.theme].color } as React.CSSProperties}>
      <p className="eyebrow">
        {formatDate(event.date)} · {event.place} · {THEMES[event.theme].label}
      </p>
      <h3>
        {event.title}
        {isScheduled(event) && <small className="muted"> (scheduled)</small>}
      </h3>
      <p className="timeline-text">{event.text}</p>
      {lesson && (
        <div className="chip-row">
          <a className="chip" href={href(lesson.path)}>
            Lesson {lesson.number}: {lesson.title}
          </a>
        </div>
      )}
    </div>
  )
}

export function Timeline({ era: initialEra = 'all', themes: initialThemes = THEME_IDS }: { era?: string; themes?: Theme[] }) {
  const [era, setEra] = useState(initialEra)
  const [themes, setThemes] = useState<Theme[]>(initialThemes)
  const range = ERAS.find((e) => e.id === era) ?? ERAS[0]
  const x = scaleFor(range.from, range.to)
  const today = toYear(TODAY) + 1 / 24
  const lanes = THEME_IDS.filter((t) => themes.includes(t))
  const H = PAD.top + Math.max(lanes.length, 1) * LANE + PAD.bottom
  const visible = useMemo(
    () =>
      EVENTS.filter((e) => themes.includes(e.theme) && toYear(e.date) >= range.from && toYear(e.date) < range.to).sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    [themes, range],
  )
  const [selected, setSelected] = useState<string>()
  const [hover, setHover] = useState<string>()
  const active =
    visible.find((e) => eventKey(e) === (hover ?? selected)) ?? [...visible].reverse().find((e) => !isScheduled(e)) ?? visible[0]

  const placed = useMemo(() => {
    const last: Record<string, { x: number; level: number }[]> = {}
    return visible.map((e) => {
      const px = x(toYear(e.date) + 1 / 24)
      const lane = lanes.indexOf(e.theme)
      const taken = (last[e.theme] ??= [])
      const near = taken.filter((p) => Math.abs(p.x - px) < 14).map((p) => p.level)
      const level = [0, -1, 1, -2, 2, -3, 3].find((l) => !near.includes(l)) ?? 0
      taken.push({ x: px, level })
      return { event: e, cx: px, cy: PAD.top + lane * LANE + LANE / 2 + level * 12 }
    })
  }, [visible, lanes, x])

  const toggle = (t: Theme) => setThemes(themes.includes(t) ? themes.filter((x) => x !== t) : [...themes, t])

  return (
    <figure className="figure timeline">
      <div className="field-map-controls">
        <Segmented
          options={ERAS.map((e) => ({ value: e.id, label: e.label }))}
          value={era}
          onChange={(v) => (setEra(v), setSelected(undefined))}
        />
        <div className="chip-row">
          {THEME_IDS.map((t) => (
            <button key={t} className="chip" aria-pressed={themes.includes(t)} onClick={() => toggle(t)}>
              <i style={{ background: THEMES[t].color }} />
              {THEMES[t].label}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="field-map-svg">
        {lanes.map((t, i) => (
          <g key={t}>
            <rect
              x={PAD.left - 10}
              y={PAD.top + i * LANE + 4}
              width={W - PAD.left - PAD.right + 20}
              height={LANE - 8}
              rx={8}
              fill={THEMES[t].color}
              fillOpacity={0.05}
            />
            <text x={0} y={PAD.top + i * LANE + LANE / 2 + 4} className="viz-label" fill={THEMES[t].color}>
              {THEMES[t].label}
            </text>
          </g>
        ))}
        {ticksFor(range.from, range.to).map(([t, label]) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={PAD.top} y2={H - PAD.bottom + 4} className="field-grid" />
            <text x={x(t)} y={H - 12} textAnchor="middle" className="viz-label" fill="var(--muted)">
              {label}
            </text>
          </g>
        ))}
        {today > range.from && today < range.to && (
          <g>
            <line x1={x(today)} x2={x(today)} y1={PAD.top} y2={H - PAD.bottom + 4} stroke="var(--accent)" strokeDasharray="4 4" />
            <text x={x(today) + 4} y={PAD.top + 10} className="viz-label" fill="var(--accent)">
              now
            </text>
          </g>
        )}
        {placed.map(({ event, cx, cy }) => {
          const key = eventKey(event)
          const isActive = active && key === eventKey(active)
          return (
            <g
              key={key}
              className={`field-node ${isActive ? 'is-selected' : ''}`}
              onClick={() => setSelected(key)}
              onPointerEnter={() => setHover(key)}
              onPointerLeave={() => setHover(undefined)}
            >
              <circle
                cx={cx}
                cy={cy}
                r={isActive ? 8 : 6}
                fill={isScheduled(event) ? 'var(--surface)' : THEMES[event.theme].color}
                stroke={THEMES[event.theme].color}
                strokeWidth={2}
              />
              <circle cx={cx} cy={cy} r={14} fill="transparent" />
            </g>
          )
        })}
      </svg>
      {active ? <Detail event={active} /> : <p className="muted">No events for this selection.</p>}
      <p className="timeline-note muted">Hollow dots are dates already fixed in law that have not arrived yet.</p>
    </figure>
  )
}
