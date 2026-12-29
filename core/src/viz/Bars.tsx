import { useRef } from 'react'
import { fmt } from '../lib/math'
import { C } from './Plane'

interface BarsProps {
  values: number[]
  labels: string[]
  domain?: [number, number]
  color?: string | ((i: number) => string)
  onChange?: (i: number, value: number) => void
  highlight?: number
  digits?: number
  hideZeros?: boolean
  width?: number
  height?: number
  title?: string
}

export function Bars({
  values,
  labels,
  domain = [0, 1],
  color = C.blue,
  onChange,
  highlight,
  digits = 2,
  hideZeros,
  width = 440,
  height = 200,
  title,
}: BarsProps) {
  const ref = useRef<SVGSVGElement>(null)
  const [top, bottom] = [title ? 30 : 18, 26]
  const plot = height - top - bottom
  const y = (v: number) => top + ((domain[1] - Math.max(domain[0], Math.min(domain[1], v))) / (domain[1] - domain[0])) * plot
  const slot = width / values.length
  const barW = Math.min(56, slot * 0.62)
  const colorOf = (i: number) => (typeof color === 'function' ? color(i) : color)

  const drag = (i: number) => (e: React.PointerEvent) => {
    if (!onChange || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ref.current!.getScreenCTM()!.inverse())
    const v = domain[1] - ((p.y - top) / plot) * (domain[1] - domain[0])
    onChange(i, Math.max(domain[0], Math.min(domain[1], v)))
  }

  return (
    <svg ref={ref} className="bars" viewBox={`0 0 ${width} ${height}`} style={{ touchAction: 'none' }}>
      {title && (
        <text className="viz-text" x={0} y={12}>
          {title}
        </text>
      )}
      <line x1={0} x2={width} y1={y(0)} y2={y(0)} stroke={C.faint} />
      {values.map((v, i) => {
        const cx = slot * (i + 0.5)
        const [y0, y1] = [y(0), y(v)]
        const faded = highlight !== undefined && highlight !== i
        return (
          <g
            key={i}
            opacity={faded ? 0.35 : 1}
            style={{ cursor: onChange ? 'ns-resize' : undefined }}
            onPointerDown={
              onChange &&
              ((e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                drag(i)(e)
              })
            }
            onPointerMove={drag(i)}
          >
            <rect x={slot * i} y={top} width={slot} height={plot} fill="transparent" />
            <rect x={cx - barW / 2} y={Math.min(y0, y1)} width={barW} height={Math.max(1, Math.abs(y1 - y0))} rx={4} fill={colorOf(i)} />
            {!(hideZeros && Math.abs(v) < 10 ** -digits / 2) && (
              <text className="bar-value" x={cx} y={v >= 0 ? y1 - 6 : y1 + 14} textAnchor="middle">
                {fmt(v, digits)}
              </text>
            )}
            <text className="bar-label" x={cx} y={height - 6} textAnchor="middle">
              {labels[i]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
