import { useState } from 'react'
import { fmt, linspace, norm, sigmoid, type Vec } from '@core/lib/math'
import { Figure, Readout, Toggle } from '@core/viz/Figure'
import { C, Handle, Label, Path, Plane, useFrame } from '@core/viz/Plane'

const PRIOR = 2.5

function decode([z1, z2]: Vec) {
  const wild = Math.max(0, norm([z1, z2]) - PRIOR) ** 1.5 * 0.35
  return {
    smile: Math.tanh(0.7 * z1 + 0.15 * z2),
    eye: 0.07 + 0.07 * sigmoid(1.1 * z2),
    brow: 0.3 * Math.tanh(0.6 * (z2 - 0.5 * z1)),
    width: 1 + 0.12 * Math.tanh(0.5 * z1 * z2),
    wild,
    phase: Math.atan2(z2, z1),
  }
}

function Face({ z, x, y, size, opacity = 1 }: { z: Vec; x: number; y: number; size: number; opacity?: number }) {
  const { smile, eye, brow, width, wild, phase } = decode(z)
  const head = linspace(0, 2 * Math.PI, 72)
    .map((p) => {
      const r = 1 + wild * (0.6 * Math.sin(3 * p + 2 * phase) + 0.4 * Math.sin(5 * p - phase))
      return `${(width * r * Math.cos(p)).toFixed(3)},${(1.05 * r * Math.sin(p)).toFixed(3)}`
    })
    .join(' ')
  const eyes: [number, number][] = [
    [-0.36, eye * (1 + wild)],
    [0.36, eye * Math.max(0.2, 1 - 0.6 * wild)],
  ]
  const mouthY = 0.38 + 0.25 * wild * Math.sin(3 * phase)
  const stroke = { stroke: 'var(--ink)', strokeWidth: 1.6, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const }
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <polygon points={head} fill="var(--surface-2)" {...stroke} />
      {eyes.map(([ex, r], i) => (
        <g key={i}>
          <circle cx={ex} cy={-0.2} r={r} fill="var(--ink)" />
          <line x1={ex - 0.15} x2={ex + 0.15} y1={-0.42 + (i ? -brow : brow) * 0.4} y2={-0.42 - (i ? -brow : brow) * 0.4} {...stroke} />
        </g>
      ))}
      <path d={`M-0.4,${mouthY} Q0,${mouthY + 0.4 * smile} 0.4,${mouthY + wild * 0.3}`} fill="none" {...stroke} />
    </g>
  )
}

function Atlas() {
  const { sx, sy, px } = useFrame()
  const grid = [-3, -2, -1, 0, 1, 2, 3]
  return (
    <g>{grid.flatMap((a) => grid.map((b) => <Face key={`${a},${b}`} z={[a, b]} x={sx(a)} y={sy(b)} size={0.3 * px} opacity={0.6} />))}</g>
  )
}

const circle = (r: number): Vec[] => linspace(0, 2 * Math.PI, 100).map((t) => [r * Math.cos(t), r * Math.sin(t)])

export function LatentSpaceViz() {
  const [z, setZ] = useState<Vec>([0.8, 0.6])
  const [atlas, setAtlas] = useState(true)
  const [prior, setPrior] = useState(true)
  const outside = norm(z) > PRIOR
  return (
    <Figure
      caption="A toy decoder g(z) that turns a 2D code z into a face. The small faces are the atlas: each one is what the decoder draws at that spot. Drag the blue point to choose z; the large face is its output. Inside the dashed circle (where training codes live) faces change smoothly. Outside it (shaded) the decoder was never trained and the faces fall apart."
      controls={
        <>
          <svg viewBox="-1.4 -1.4 2.8 2.8" style={{ width: '100%', maxWidth: 200, alignSelf: 'center' }}>
            <Face z={z} x={0} y={0} size={1} />
          </svg>
          <Readout label="z_1" value={fmt(z[0], 1)} />
          <Readout label="z_2" value={fmt(z[1], 1)} />
          <Readout label="\|\mathbf{z}\|" value={fmt(norm(z))} color={outside ? C.orange : C.aqua} />
          <Readout label="\text{region}" value={outside ? 'outside training' : 'typical'} />
          <Toggle label="Show latent atlas" checked={atlas} onChange={setAtlas} />
          <Toggle label="Shade where training never went" checked={prior} onChange={setPrior} />
        </>
      }
    >
      <Plane x={[-4, 4]} y={[-4, 4]}>
        {prior && (
          <Path
            points={[[-4, -4], [4, -4], [4, 4], [-4, 4], [-4, -4], ...circle(PRIOR)]}
            color="none"
            fill="color-mix(in srgb, var(--c2) 10%, transparent)"
            fillRule="evenodd"
          />
        )}
        {prior && <Path points={circle(PRIOR)} color={C.orange} width={1.5} dashed />}
        {atlas && <Atlas />}
        <Label at={[3.9, -0.45]} anchor="end" color={C.muted} plain>
          z
          <tspan baselineShift="sub" fontSize="11">
            1
          </tspan>
          : mostly the smile
        </Label>
        <Label at={[0.2, 3.7]} anchor="start" color={C.muted} plain>
          z
          <tspan baselineShift="sub" fontSize="11">
            2
          </tspan>
          : mostly the eyes
        </Label>
        <Handle at={z} onChange={setZ} color={C.blue} />
      </Plane>
    </Figure>
  )
}
