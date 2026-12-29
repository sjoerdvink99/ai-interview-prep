import { useMemo, useState } from 'react'
import { add, dot, fmt, gaussianSampler, linspace, norm, range, scale, sub, type Vec } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Handle, Label, Path, Plane } from '@core/viz/Plane'

const lerp = (a: Vec, b: Vec, t: number): Vec => add(scale(a, 1 - t), scale(b, t))

function slerp(a: Vec, b: Vec, t: number): Vec {
  const omega = Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norm(a) * norm(b) || 1))))
  if (omega < 1e-4) return lerp(a, b, t)
  return add(scale(a, Math.sin((1 - t) * omega) / Math.sin(omega)), scale(b, Math.sin(t * omega) / Math.sin(omega)))
}

const R = 3

const subscript = (base: string, index: string) => (
  <>
    {base}
    <tspan baselineShift="sub" fontSize="11">
      {index}
    </tspan>
  </>
)
const ring = (r: number): Vec[] => linspace(0, 2 * Math.PI, 120).map((t) => [r * Math.cos(t), r * Math.sin(t)])

export function InterpolationViz() {
  const [z0, setZ0] = useState<Vec>([3, 0.4])
  const [z1, setZ1] = useState<Vec>([-1.2, 2.8])
  const [t, setT] = useState(0.5)
  const [d, setD] = useState(512)
  const ts = linspace(0, 1, 60)
  const omega = Math.acos(Math.max(-1, Math.min(1, dot(z0, z1) / (norm(z0) * norm(z1) || 1))))
  const [pl, ps] = [lerp(z0, z1, t), slerp(z0, z1, t)]
  const [cw, ch, top] = [440, 120, 4]
  const cx = (u: number) => u * cw
  const cy = (v: number) => top + ch - (v / 4.5) * ch
  const curve = (f: (u: number) => number) => ts.map((u, i) => `${i ? 'L' : 'M'}${cx(u).toFixed(1)},${cy(f(u)).toFixed(1)}`).join('')

  return (
    <Figure
      caption="A 2D cartoon of a latent space. The shaded ring is where typical samples live. Drag the two black codes and the t slider. The straight line (orange) cuts through the middle, where the length of z dips; the arc (aqua) stays on the ring. The chart below plots that length along each path. The d slider shows how deep the dip gets in a real latent space."
      controls={
        <>
          <Slider label="t\ \text{(how far along)}" value={t} onChange={setT} min={0} max={1} step={0.01} digits={2} />
          <Readout label="\text{lerp length}" value={fmt(norm(pl))} color={C.orange} />
          <Readout label="\text{slerp length}" value={fmt(norm(ps))} color={C.aqua} />
          <Readout label="\text{angle }\Omega" value={`${fmt((omega * 180) / Math.PI, 0)}°`} />
          <hr className="controls-divider" />
          <Slider label="d\ \text{(real dimension)}" value={d} onChange={setD} min={2} max={1024} step={2} digits={0} />
          <Readout label="\text{typical length } \sqrt{d}" value={fmt(Math.sqrt(d), 1)} />
          <Readout label="\text{lerp midpoint } \sqrt{d/2}" value={fmt(Math.sqrt(d / 2), 1)} color={C.orange} />
        </>
      }
    >
      <div className="figure-stack">
        <Plane x={[-4.5, 4.5]} y={[-4.5, 4.5]} labels>
          <Path
            points={[...ring(R + 0.5), ...ring(R - 0.5)]}
            color="none"
            fill="color-mix(in srgb, var(--c1) 12%, transparent)"
            fillRule="evenodd"
          />
          <Path points={ring(R)} color={C.faint} width={1} dashed />
          <Path points={ts.map((u) => lerp(z0, z1, u))} color={C.orange} width={2.5} />
          <Path points={ts.map((u) => slerp(z0, z1, u))} color={C.aqua} width={2.5} />
          <Dot at={pl} color={C.orange} r={5.5} />
          <Dot at={ps} color={C.aqua} r={5.5} />
          <Label at={z0} dy={-14} color={C.ink}>
            {subscript('z', '0')}
          </Label>
          <Label at={z1} dy={-14} color={C.ink}>
            {subscript('z', '1')}
          </Label>
          <Handle at={z0} onChange={setZ0} color={C.ink} />
          <Handle at={z1} onChange={setZ1} color={C.ink} />
        </Plane>
        <svg viewBox={`0 0 ${cw} ${ch + 26}`} style={{ width: '100%', maxWidth: 520, alignSelf: 'center', overflow: 'visible' }}>
          <rect x={0} y={cy(R + 0.5)} width={cw} height={cy(R - 0.5) - cy(R + 0.5)} fill="color-mix(in srgb, var(--c1) 12%, transparent)" />
          <line x1={0} x2={cw} y1={cy(0)} y2={cy(0)} stroke={C.faint} />
          <path d={curve((u) => norm(lerp(z0, z1, u)))} fill="none" stroke={C.orange} strokeWidth={2.5} />
          <path d={curve((u) => norm(slerp(z0, z1, u)))} fill="none" stroke={C.aqua} strokeWidth={2.5} />
          <line x1={cx(t)} x2={cx(t)} y1={top} y2={cy(0)} stroke={C.muted} strokeDasharray="3 3" />
          <text className="viz-text" x={0} y={ch + 22}>
            t = 0
          </text>
          <text className="viz-text" x={cw} y={ch + 22} textAnchor="end">
            t = 1
          </text>
          <text className="viz-text" x={cw / 2} y={ch + 22} textAnchor="middle">
            length ‖z(t)‖ along each path
          </text>
          <text className="viz-text" x={4} y={cy(R + 0.5) - 4}>
            typical length
          </text>
        </svg>
      </div>
    </Figure>
  )
}

const arc = (s: number): Vec => {
  const theta = 0.4 + 3.6 * Math.PI * s
  const r = 0.6 + 0.32 * theta
  return [r * Math.cos(theta), r * Math.sin(theta)]
}

const ARC = linspace(0, 1, 400).map(arc)

const arcLengths = ARC.reduce<number[]>((acc, p, i) => [...acc, i ? acc[i - 1] + norm(sub(p, ARC[i - 1])) : 0], [])

const nearestIndex = (p: Vec) => ARC.reduce((best, q, i) => (norm(sub(q, p)) < norm(sub(ARC[best], p)) ? i : best), 0)

const toManifold = (p: Vec) => norm(sub(ARC[nearestIndex(p)], p))

export function ManifoldPathViz() {
  const samples = useMemo(() => {
    const g = gaussianSampler(21)
    return range(110).map((i) => add(arc(i / 109), [0.07 * g(), 0.07 * g()] as Vec))
  }, [])
  const [i0, setI0] = useState(60)
  const [i1, setI1] = useState(330)
  const [t, setT] = useState(0.5)
  const [a, b] = [ARC[i0], ARC[i1]]
  const straight = lerp(a, b, t)
  const [lo, hi] = [Math.min(i0, i1), Math.max(i0, i1)]
  const geodesic = ARC.slice(lo, hi + 1)
  const target = arcLengths[i0] + (arcLengths[i1] - arcLengths[i0]) * t
  const along = ARC[arcLengths.reduce((best, s, i) => (Math.abs(s - target) < Math.abs(arcLengths[best] - target) ? i : best), 0)]
  const worst = Math.max(...linspace(0, 1, 40).map((u) => toManifold(lerp(a, b, u))))

  return (
    <Figure
      caption="The gray dots are data lying on a curved line (a spiral). Drag the two black endpoints along it and move t. The straight line (orange) leaves the data; the path along the data (aqua, the geodesic) never does. A decoder or later layer has never seen anything like the orange midpoints."
      controls={
        <>
          <Slider label="t" value={t} onChange={setT} min={0} max={1} step={0.01} digits={2} />
          <Readout label="\text{straight: gap to data now}" value={fmt(toManifold(straight))} color={C.orange} />
          <Readout label="\text{straight: worst gap}" value={fmt(worst)} color={C.orange} />
          <Readout label="\text{geodesic: gap to data}" value={fmt(0)} color={C.aqua} />
          <Readout label="\text{straight path length}" value={fmt(norm(sub(b, a)))} />
          <Readout label="\text{geodesic path length}" value={fmt(Math.abs(arcLengths[i1] - arcLengths[i0]))} />
        </>
      }
    >
      <Plane x={[-5, 5]} y={[-5, 5]} grid={false} axes={false}>
        {samples.map((p, i) => (
          <Dot key={i} at={p} r={2.6} color={C.faint} />
        ))}
        <Path points={geodesic} color={C.aqua} width={3} />
        <Path points={[a, b]} color={C.orange} width={2.5} />
        <Dot at={straight} color={C.orange} r={5.5} />
        <Dot at={along} color={C.aqua} r={5.5} />
        <Label at={a} dy={-14}>
          {subscript('x', '0')}
        </Label>
        <Label at={b} dy={-14}>
          {subscript('x', '1')}
        </Label>
        <Handle at={a} onChange={(p) => setI0(nearestIndex(p))} color={C.ink} snap={0.01} />
        <Handle at={b} onChange={(p) => setI1(nearestIndex(p))} color={C.ink} snap={0.01} />
      </Plane>
    </Figure>
  )
}
