import { useState } from 'react'
import { apply, det, eigen, fmt, lerpMat, norm, range, svd, type Mat, type Vec } from '@core/lib/math'
import { Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { Arrow, C, Handle, Label, Path, Plane } from '@core/viz/Plane'

type Show = 'grid' | 'det' | 'eigen' | 'svd' | 'rank'

const PRESETS: { label: string; m: Mat }[] = [
  { label: 'Identity', m: [1, 0, 0, 1] },
  { label: 'Rotate', m: [Math.SQRT1_2, -Math.SQRT1_2, Math.SQRT1_2, Math.SQRT1_2] },
  { label: 'Shear', m: [1, 1, 0, 1] },
  { label: 'Scale', m: [2, 0, 0, 0.5] },
  { label: 'Reflect', m: [1, 0, 0, -1] },
  { label: 'Singular', m: [1, 2, 0.5, 1] },
]

const INITIAL: Record<Show, Mat> = {
  grid: [1, 1, 0, 1],
  det: [1.5, 0.5, 0.3, 1],
  eigen: [1.5, 0.5, 0.5, 1.5],
  svd: [0.8, -0.2, 1.7, 0.8],
  rank: [1, 2, 0.5, 1],
}

function Tag({ at, parts, color }: { at: Vec; parts: [string, string][]; color: string }) {
  const r = norm(at) || 1
  return (
    <Label at={[at[0] + (0.4 * at[0]) / r, at[1] + (0.4 * at[1]) / r]} color={color} dy={5}>
      {parts.flatMap(([base, sub], n) => [
        <tspan key={`b${n}`} dy={n ? -4 : 0}>
          {base}
        </tspan>,
        <tspan key={`s${n}`} dy={4} fontSize={11}>
          {sub}
        </tspan>,
      ])}
    </Label>
  )
}

const colored = (color: string, x: number) => `\\htmlStyle{color: ${color}}{${fmt(x, 1)}}`

function rankOf(m: Mat) {
  if (m.every((x) => Math.abs(x) < 1e-9)) return 0
  return Math.abs(det(m)) < 1e-6 ? 1 : 2
}

export function MatrixViz({ show = 'grid', initial }: { show?: Show; initial?: Mat }) {
  const [m, setM] = useState<Mat>(initial ?? INITIAL[show])
  const [t, setT] = useState(1)
  const [x, setX] = useState<Vec>([1.5, -0.5])
  const mt = lerpMat(m, t)
  const [a, b, c, d] = m
  const i: Vec = [mt[0], mt[2]]
  const j: Vec = [mt[1], mt[3]]
  const D = det(mt)
  const set = (k: number) => (v: number) => setM(m.map((e, n) => (n === k ? v : e)) as Mat)
  const ticks = range(17).map((n) => n - 8)
  const ax = apply(mt, x)
  const aligned = Math.abs(x[0] * ax[1] - x[1] * ax[0]) < 0.06 * norm(x) * Math.max(norm(ax), 0.1) && norm(ax) > 0.05
  const eig = eigen(mt)
  const s = svd(mt)
  const circle = range(73).map((n) => [Math.cos((n * Math.PI) / 36), Math.sin((n * Math.PI) / 36)] as Vec)
  const rank = rankOf(mt)
  const span = norm(i) > 1e-6 ? i : j

  return (
    <Figure
      caption={
        {
          grid: 'Pick a preset, then slide t from 0 to 1 to watch the plane move. The blue and orange arrows show where î and ĵ land; they are the two columns of A.',
          det: 'The shaded shape is where the unit square (area 1) lands. Its area is the determinant; orange means the plane was flipped over.',
          eigen:
            'Drag the black tip of x around. Ax (violet) usually points somewhere else; on an aqua dashed line it turns aqua and lines up with x.',
          svd: 'The dashed circle is every input of length 1; the violet ellipse is where they land. The dashed inputs v1 and v2 land on the ellipse axes σ1u1 and σ2u2.',
          rank: 'The two columns point the same way, so the whole plane is squashed onto the aqua line: rank 1. Move any slider to unsquash it.',
        }[show]
      }
      controls={
        <>
          <div className="chip-row">
            {PRESETS.map((p) => (
              <button key={p.label} className="chip" aria-pressed={p.m.every((v, n) => v === m[n])} onClick={() => setM(p.m)}>
                {p.label}
              </button>
            ))}
          </div>
          <Formula>{`A = \\begin{bmatrix} ${colored(C.blue, a)} & ${colored(C.orange, b)} \\\\ ${colored(C.blue, c)} & ${colored(C.orange, d)} \\end{bmatrix}`}</Formula>
          <Slider label="a_{11}\ \ (\hat{\imath}\text{ lands at this } x)" value={a} onChange={set(0)} min={-2} max={2} color={C.blue} />
          <Slider label="a_{21}\ \ (\hat{\imath}\text{ lands at this } y)" value={c} onChange={set(2)} min={-2} max={2} color={C.blue} />
          <Slider label="a_{12}\ \ (\hat{\jmath}\text{ lands at this } x)" value={b} onChange={set(1)} min={-2} max={2} color={C.orange} />
          <Slider label="a_{22}\ \ (\hat{\jmath}\text{ lands at this } y)" value={d} onChange={set(3)} min={-2} max={2} color={C.orange} />
          <Slider label="t\ \ (\text{0 = before, 1 = after})" value={t} onChange={setT} min={0} max={1} step={0.01} digits={2} />
          {show === 'det' && (
            <Readout label="\text{area} = \det A" value={`${fmt(D)}${D < 0 ? ' (flipped)' : ''}`} color={D < 0 ? C.orange : C.aqua} />
          )}
          {show === 'eigen' &&
            (eig.length ? (
              eig.map((e, n) => <Readout key={n} label={`\\lambda_${n + 1}`} value={fmt(e.value)} color={C.aqua} />)
            ) : (
              <Readout label="\lambda" value="none real" />
            ))}
          {show === 'eigen' && (
            <Readout
              label="\text{is } \mathbf{x} \text{ an eigenvector?}"
              value={aligned ? 'yes' : 'no'}
              color={aligned ? C.aqua : undefined}
            />
          )}
          {show === 'svd' && (
            <>
              <Readout label="\sigma_1" value={fmt(Math.max(s.s1, s.s2))} color={C.blue} />
              <Readout label="\sigma_2" value={fmt(Math.min(s.s1, s.s2))} color={C.orange} />
            </>
          )}
          {show === 'rank' && (
            <>
              <Readout label="\det A" value={fmt(D)} />
              <Readout label="\operatorname{rank} A" value={rank} color={C.aqua} />
            </>
          )}
        </>
      }
    >
      <Plane x={[-4, 4]} y={[-4, 4]} labels>
        <g opacity={show === 'eigen' || show === 'svd' ? 0.15 : 0.35}>
          {ticks.map((k) => (
            <g key={k}>
              <Path points={[apply(mt, [k, -8]), apply(mt, [k, 8])]} color={C.orange} width={1} />
              <Path points={[apply(mt, [-8, k]), apply(mt, [8, k])]} color={C.blue} width={1} />
            </g>
          ))}
        </g>
        {show === 'det' && (
          <Path
            points={[[0, 0], i, [i[0] + j[0], i[1] + j[1]], j]}
            closed
            color="none"
            fill={D < 0 ? C.orange : C.aqua}
            fillOpacity={0.25}
          />
        )}
        {show === 'rank' && rank === 1 && (
          <Path
            points={[
              [span[0] * -20, span[1] * -20],
              [span[0] * 20, span[1] * 20],
            ]}
            color={C.aqua}
            width={4}
            opacity={0.6}
          />
        )}
        {show === 'eigen' &&
          eig.map((e, n) => (
            <Path
              key={n}
              points={[
                [e.vector[0] * -10, e.vector[1] * -10],
                [e.vector[0] * 10, e.vector[1] * 10],
              ]}
              color={C.aqua}
              width={1.5}
              dashed
            />
          ))}
        {show === 'svd' && (
          <>
            <Path points={circle} color={C.muted} width={1.5} dashed />
            <Path points={circle.map((p) => apply(mt, p))} color={C.violet} width={2.5} />
            <Arrow to={s.v1} color={C.blue} width={1.5} dashed />
            <Arrow to={s.v2} color={C.orange} width={1.5} dashed />
            <Arrow to={[s.u1[0] * s.s1, s.u1[1] * s.s1]} color={C.blue} />
            <Arrow to={[s.u2[0] * s.s2, s.u2[1] * s.s2]} color={C.orange} />
            <Tag at={s.v1} parts={[['v', '1']]} color={C.blue} />
            <Tag at={s.v2} parts={[['v', '2']]} color={C.orange} />
            <Tag
              at={[s.u1[0] * s.s1, s.u1[1] * s.s1]}
              parts={[
                ['σ', '1'],
                ['u', '1'],
              ]}
              color={C.blue}
            />
            <Tag
              at={[s.u2[0] * s.s2, s.u2[1] * s.s2]}
              parts={[
                ['σ', '2'],
                ['u', '2'],
              ]}
              color={C.orange}
            />
          </>
        )}
        {show !== 'svd' && (
          <>
            <Arrow to={i} color={C.blue} label="Aî" />
            <Arrow to={j} color={C.orange} label="Aĵ" />
          </>
        )}
        {show === 'eigen' && (
          <>
            <Arrow to={ax} color={aligned ? C.aqua : C.violet} label="Ax" width={3.5} />
            <Arrow to={x} color={C.ink} label="x" width={2} />
            <Handle at={x} onChange={setX} color={C.ink} />
          </>
        )}
      </Plane>
    </Figure>
  )
}
