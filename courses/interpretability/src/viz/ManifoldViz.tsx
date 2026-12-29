import { useState } from 'react'
import { add, angle, fmt, fromAngle, gaussianSampler, linspace, norm, range, scale, sub, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane } from '@core/viz/Plane'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const R = 1.5
const STEP = (2 * Math.PI) / 7
const theta = (d: number) => Math.PI / 2 - d * STEP
const CENTERS = DAYS.map((_, d) => fromAngle(theta(d), R))

const SAMPLES = (() => {
  const g = gaussianSampler(11)
  return DAYS.flatMap((_, d) => range(6).map(() => ({ d, p: add(CENTERS[d], [0.08 * g(), 0.08 * g()]) as Vec })))
})()

const decodeDay = (h: Vec) => ((Math.round((Math.PI / 2 - angle(h)) / STEP) % 7) + 7) % 7

type Mode = 'add' | 'rotate'

export function ManifoldViz() {
  const [mode, setMode] = useState<Mode>('add')
  const [target, setTarget] = useState(4)
  const [alpha, setAlpha] = useState(0.5)
  const start = 1
  const delta = sub(CENTERS[target], CENTERS[start])
  let turn = theta(target) - theta(start)
  if (turn > Math.PI) turn -= 2 * Math.PI
  if (turn < -Math.PI) turn += 2 * Math.PI
  const linear = (a: number) => add(CENTERS[start], scale(delta, a))
  const rotated = (a: number) => fromAngle(theta(start) + a * turn, R)
  const steer = mode === 'add' ? linear : rotated
  const h = steer(alpha)
  const off = Math.abs(norm(h) - R)
  const ts = linspace(0, 2, 80)

  return (
    <Figure
      caption="Grey dots are activations for each weekday; they sit on a circle (the shaded band). Start at Tuesday (violet), pick a target day, and slide α. Orange is the straight path made by adding a vector; aqua is the path made by rotating along the circle. The big dot is the steered activation h′."
      controls={
        <>
          <Segmented
            options={[
              { value: 'add', label: 'Add vector' },
              { value: 'rotate', label: 'Rotate' },
            ]}
            value={mode}
            onChange={setMode}
          />
          <div className="chip-row">
            {DAYS.map(
              (d, i) =>
                i !== start && (
                  <button key={d} className="chip" aria-pressed={i === target} onClick={() => setTarget(i)}>
                    {d}
                  </button>
                ),
            )}
          </div>
          <Formula>
            {mode === 'add'
              ? `\\mathbf{h}' = \\boldsymbol{\\mu}_{\\text{Tue}} + \\alpha(\\boldsymbol{\\mu}_{\\text{${DAYS[target]}}} - \\boldsymbol{\\mu}_{\\text{Tue}})`
              : `\\mathbf{h}' = R_{\\alpha\\phi}\\,\\boldsymbol{\\mu}_{\\text{Tue}}`}
          </Formula>
          <Slider
            label="\alpha"
            value={alpha}
            onChange={setAlpha}
            min={0}
            max={2}
            step={0.05}
            digits={2}
            color={mode === 'add' ? C.orange : C.aqua}
          />
          <Readout
            label="\text{distance from circle}"
            value={`${fmt(off)} ${off > 0.3 ? '(off)' : '(on)'}`}
            color={off > 0.3 ? C.orange : C.aqua}
          />
          <Readout label="\text{length } \|\mathbf{h}'\| \text{ (real days: 1.50)}" value={fmt(norm(h))} />
          <Readout label="\text{nearest day}" value={DAYS[decodeDay(h)]} />
        </>
      }
    >
      <Plane x={[-2.6, 2.6]} y={[-2.6, 2.6]} grid={0.5}>
        <Path points={linspace(0, 2 * Math.PI, 90).map((t) => fromAngle(t, R))} color={C.faint} width={10} opacity={0.5} />
        {SAMPLES.map(({ p }, i) => (
          <Dot key={i} at={p} r={2.5} color={C.muted} opacity={0.5} />
        ))}
        {CENTERS.map((c, d) => (
          <g key={d}>
            <Dot at={c} r={4} color={d === start ? C.violet : d === target ? C.blue : C.ink} />
            <Label at={scale(c, 1.28)} dy={5} color={d === start ? C.violet : d === target ? C.blue : C.muted}>
              {DAYS[d]}
            </Label>
          </g>
        ))}
        <Path
          points={ts.map(linear)}
          color={C.orange}
          width={mode === 'add' ? 2.5 : 1.25}
          dashed={mode !== 'add'}
          opacity={mode === 'add' ? 1 : 0.5}
        />
        <Path
          points={ts.map(rotated)}
          color={C.aqua}
          width={mode === 'rotate' ? 2.5 : 1.25}
          dashed={mode !== 'rotate'}
          opacity={mode === 'rotate' ? 1 : 0.5}
        />
        <Dot at={h} r={6.5} color={off > 0.3 ? C.orange : C.aqua} label="h′" />
      </Plane>
    </Figure>
  )
}
