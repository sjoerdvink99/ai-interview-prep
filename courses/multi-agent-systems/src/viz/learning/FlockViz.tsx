import { useEffect, useRef, useState } from 'react'
import { agreement, FIELD, newFlock, stepFlock, type FlockRules } from '../../lib/learning'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const BIRDS = 45
const SEED = 7
const HEAD_START = 200

const settle = (rules: FlockRules) => range(HEAD_START).reduce((birds) => stepFlock(birds, rules), newFlock(BIRDS, SEED))
const START: FlockRules = { apart: 1, align: 0, together: 0 }

export function FlockViz() {
  const [rules, setRules] = useState(START)
  const [birds, setBirds] = useState(() => newFlock(BIRDS, SEED))
  const [playing, setPlaying] = useState(false)
  const latest = useRef(rules)

  useEffect(() => {
    latest.current = rules
  }, [rules])

  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function tick() {
      setBirds((current) => stepFlock(current, latest.current))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const change = (key: keyof FlockRules) => (value: number) => setRules({ ...rules, [key]: value })

  return (
    <Figure
      caption="Every bird only looks at the birds near it. No bird leads and no rule mentions a flock. The field wraps around, so a bird that leaves on one side returns on the other."
      controls={
        <>
          <Slider label="keep some distance" value={rules.apart} onChange={change('apart')} min={0} max={2} color={C.rose} />
          <Slider label="fly the same way" value={rules.align} onChange={change('align')} min={0} max={2} color={C.blue} />
          <Slider label="stay together" value={rules.together} onChange={change('together')} min={0} max={2} color={C.aqua} />
          <Divider />
          <Readout label="fly in one direction" value={`${(agreement(birds) * 100).toFixed(0)}%`} color={C.blue} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="button primary" onClick={() => setPlaying(!playing)}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <button className="button" onClick={() => setBirds(settle(rules))}>
              Skip ahead
            </button>
            <button className="button" onClick={() => setBirds(newFlock(BIRDS, SEED))}>
              Scatter
            </button>
          </div>
        </>
      }
    >
      <svg viewBox={`0 0 ${FIELD[0]} ${FIELD[1]}`} role="img" aria-label="A field of birds" style={{ overflow: 'hidden' }}>
        <rect width={FIELD[0]} height={FIELD[1]} rx={8} fill="var(--surface-2)" />
        {birds.map(({ at, velocity }, i) => (
          <path
            key={i}
            d="M7 0L-5 4.5L-2.5 0L-5 -4.5Z"
            fill={C.blue}
            transform={`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${((Math.atan2(velocity[1], velocity[0]) * 180) / Math.PI).toFixed(0)})`}
          />
        ))}
      </svg>
    </Figure>
  )
}
