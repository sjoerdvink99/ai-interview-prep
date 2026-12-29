import { createContext, useContext, useId, useRef, type ReactNode, type SVGProps } from 'react'
import type { Vec } from '../lib/math'

export const C = {
  blue: 'var(--c1)',
  orange: 'var(--c2)',
  aqua: 'var(--c3)',
  violet: 'var(--c4)',
  rose: 'var(--c5)',
  amber: 'var(--c6)',
  ink: 'var(--ink)',
  muted: 'var(--muted)',
  faint: 'var(--faint)',
}

interface Frame {
  sx: (x: number) => number
  sy: (y: number) => number
  px: number
  clip: string
  x: [number, number]
  y: [number, number]
  toMath: (e: { clientX: number; clientY: number }) => Vec
}

const FrameContext = createContext<Frame>(null!)
export const useFrame = () => useContext(FrameContext)

interface PlaneProps {
  x?: [number, number]
  y?: [number, number]
  width?: number
  height?: number
  grid?: number | false
  axes?: boolean
  labels?: boolean
  background?: ReactNode
  children?: ReactNode
  onPointerDown?: (p: Vec) => void
}

export function Plane({
  x = [-5, 5],
  y = [-5, 5],
  width = 440,
  height: fixedHeight,
  grid = 1,
  axes = true,
  labels = false,
  background,
  children,
  onPointerDown,
}: PlaneProps) {
  const ref = useRef<SVGSVGElement>(null)
  const clip = useId()
  const px = width / (x[1] - x[0])
  const height = fixedHeight ?? (y[1] - y[0]) * px
  const py = height / (y[1] - y[0])
  const sx = (v: number) => (v - x[0]) * px
  const sy = (v: number) => (y[1] - v) * py
  const toMath = (e: { clientX: number; clientY: number }): Vec => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ref.current!.getScreenCTM()!.inverse())
    return [p.x / px + x[0], y[1] - p.y / py]
  }
  const ticks = (lo: number, hi: number) =>
    grid ? Array.from({ length: Math.floor(hi / grid) - Math.ceil(lo / grid) + 1 }, (_, i) => (Math.ceil(lo / grid) + i) * grid) : []

  return (
    <FrameContext.Provider value={{ sx, sy, px, clip, x, y, toMath }}>
      <svg
        ref={ref}
        className="plane"
        viewBox={`0 0 ${width} ${height}`}
        onPointerDown={onPointerDown && ((e) => onPointerDown(toMath(e)))}
      >
        <clipPath id={clip}>
          <rect width={width} height={height} />
        </clipPath>
        {background}
        <g className="grid">
          {ticks(x[0], x[1]).map((t) => (
            <line key={`x${t}`} x1={sx(t)} x2={sx(t)} y1={0} y2={height} />
          ))}
          {ticks(y[0], y[1]).map((t) => (
            <line key={`y${t}`} y1={sy(t)} y2={sy(t)} x1={0} x2={width} />
          ))}
        </g>
        {axes && (
          <g className="axes">
            {y[0] <= 0 && y[1] >= 0 && <line x1={0} x2={width} y1={sy(0)} y2={sy(0)} />}
            {x[0] <= 0 && x[1] >= 0 && <line y1={0} y2={height} x1={sx(0)} x2={sx(0)} />}
          </g>
        )}
        {labels && (
          <g className="tick-labels">
            {ticks(x[0], x[1])
              .filter((t) => t !== 0 && t !== x[0] && t !== x[1])
              .map((t) => (
                <text key={`lx${t}`} x={sx(t)} y={Math.min(Math.max(sy(0) + 14, 12), height - 4)} textAnchor="middle">
                  {t}
                </text>
              ))}
            {ticks(y[0], y[1])
              .filter((t) => t !== 0 && t !== y[0] && t !== y[1])
              .map((t) => (
                <text key={`ly${t}`} x={Math.min(Math.max(sx(0) - 6, 18), width - 4)} y={sy(t) + 4} textAnchor="end">
                  {t}
                </text>
              ))}
          </g>
        )}
        {children}
      </svg>
    </FrameContext.Provider>
  )
}

interface ArrowProps {
  to: Vec
  from?: Vec
  color?: string
  label?: string
  width?: number
  dashed?: boolean
  opacity?: number
}

export function Arrow({ to, from = [0, 0], color = C.ink, label, width = 2.5, dashed, opacity = 1 }: ArrowProps) {
  const { sx, sy } = useFrame()
  const [x1, y1, x2, y2] = [sx(from[0]), sy(from[1]), sx(to[0]), sy(to[1])]
  const len = Math.hypot(x2 - x1, y2 - y1)
  if (len < 1) return null
  const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len]
  const head = Math.min(11, len * 0.5)
  const [bx, by] = [x2 - ux * head, y2 - uy * head]
  const w = head * 0.45
  return (
    <g opacity={opacity}>
      <line
        x1={x1}
        y1={y1}
        x2={bx}
        y2={by}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? '5 5' : undefined}
      />
      <path d={`M${x2},${y2} L${bx - uy * w},${by + ux * w} L${bx + uy * w},${by - ux * w} Z`} fill={color} />
      {label && (
        <text className="viz-label" x={x2 + ux * 12} y={y2 + uy * 12 + 4} textAnchor="middle" fill={color}>
          {label}
        </text>
      )}
    </g>
  )
}

export function Segment({
  from,
  to,
  color = C.muted,
  width = 1.5,
  dashed = true,
}: {
  from: Vec
  to: Vec
  color?: string
  width?: number
  dashed?: boolean
}) {
  const { sx, sy } = useFrame()
  return (
    <line
      x1={sx(from[0])}
      y1={sy(from[1])}
      x2={sx(to[0])}
      y2={sy(to[1])}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dashed ? '4 4' : undefined}
    />
  )
}

export function Path({
  points,
  color = C.ink,
  width = 2.5,
  closed,
  fill = 'none',
  dashed,
  ...rest
}: { points: Vec[]; color?: string; width?: number; closed?: boolean; fill?: string; dashed?: boolean } & Omit<
  SVGProps<SVGPathElement>,
  'points' | 'fill'
>) {
  const { sx, sy, clip } = useFrame()
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join('') + (closed ? 'Z' : '')
  return (
    <path
      d={d}
      stroke={color}
      strokeWidth={width}
      fill={fill}
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeDasharray={dashed ? '5 5' : undefined}
      clipPath={`url(#${clip})`}
      {...rest}
    />
  )
}

export function Dot({
  at,
  color = C.ink,
  r = 4.5,
  label,
  opacity,
}: {
  at: Vec
  color?: string
  r?: number
  label?: string
  opacity?: number
}) {
  const { sx, sy } = useFrame()
  return (
    <g opacity={opacity}>
      <circle cx={sx(at[0])} cy={sy(at[1])} r={r} fill={color} className="dot" />
      {label && (
        <text className="viz-label" x={sx(at[0]) + 9} y={sy(at[1]) - 8} fill={color}>
          {label}
        </text>
      )}
    </g>
  )
}

export function Label({
  at,
  children,
  color = C.ink,
  anchor = 'middle',
  dy = 0,
  plain,
}: {
  at: Vec
  children: ReactNode
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  dy?: number
  plain?: boolean
}) {
  const { sx, sy } = useFrame()
  return (
    <text className={plain ? 'viz-word' : 'viz-label'} x={sx(at[0])} y={sy(at[1]) + dy} fill={color} textAnchor={anchor}>
      {children}
    </text>
  )
}

interface HandleProps {
  at: Vec
  onChange: (p: Vec) => void
  color?: string
  snap?: number
  constrain?: (p: Vec) => Vec
}

export function Handle({ at, onChange, color = C.ink, snap = 0.1, constrain = (p) => p }: HandleProps) {
  const { sx, sy, toMath, x, y } = useFrame()
  const update = (e: React.PointerEvent) => {
    const [px, py] = toMath(e)
    const clampTo = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, Math.round(v / snap) * snap))
    onChange(constrain([clampTo(px, x), clampTo(py, y)]))
  }
  return (
    <g
      className="handle"
      onPointerDown={(e) => {
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && update(e)}
    >
      <circle cx={sx(at[0])} cy={sy(at[1])} r={16} fill="transparent" />
      <circle cx={sx(at[0])} cy={sy(at[1])} r={6.5} fill={color} className="handle-dot" />
    </g>
  )
}
