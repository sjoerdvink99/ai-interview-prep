import { useState } from 'react'
import { WIDEST_ANGLE, slopeInside, staysInside } from '../../lib/fiber'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const START = 64
const END = 344
const MIDDLE = 104
const HALF = 30
const STRETCH = 8
const CLADDING = 34

function rayInside(slope: number) {
  if (slope === 0) return `M${START} ${MIDDLE}H${END}`
  let path = `M${START} ${MIDDLE}`
  let x = START
  let y = MIDDLE
  let direction = -1
  while (x < END) {
    const wall = MIDDLE + direction * HALF
    const run = Math.min(Math.abs(wall - y) / slope, END - x)
    x += run
    y += direction * run * slope
    path += `L${x.toFixed(1)} ${y.toFixed(1)}`
    direction = -direction
  }
  return path
}

export function FiberBounceViz() {
  const [degrees, setDegrees] = useState(6)
  const inside = staysInside(degrees)
  const slope = slopeInside(degrees) * STRETCH
  const outsideRise = Math.tan((degrees * Math.PI) / 180) * STRETCH * 26
  const exitX = START + (slope > 0 ? HALF / slope : 0)

  return (
    <Figure
      caption="The inside of a glass fiber, stretched eight times in height so that the angles are easy to see. Light that enters at a small angle bounces along the core. Light that enters too steeply leaks out."
      controls={
        <>
          <Slider label="angle of the light (degrees)" value={degrees} onChange={setDegrees} min={0} max={16} step={0.5} color={C.amber} />
          <Divider />
          <Readout label="widest angle that works" value={`${WIDEST_ANGLE.toFixed(0)}°`} />
          <Readout label="the light" value={inside ? 'arrives' : 'leaks out'} color={inside ? C.aqua : C.rose} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 216"
        role="img"
        aria-label={`Light at ${degrees} degrees ${inside ? 'stays in the fiber' : 'leaks out of the fiber'}`}
      >
        <rect x={START} y={MIDDLE - HALF - CLADDING} width={END - START} height={2 * (HALF + CLADDING)} fill={C.blue} opacity={0.12} />
        <rect x={START} y={MIDDLE - HALF} width={END - START} height={2 * HALF} fill={C.blue} opacity={0.22} />
        <path d={`M${START} ${MIDDLE - HALF}H${END}M${START} ${MIDDLE + HALF}H${END}`} stroke={C.blue} strokeWidth={1.5} />
        <path d={`M${START - 26} ${MIDDLE + outsideRise}L${START} ${MIDDLE}`} stroke={C.amber} strokeWidth={3.5} strokeLinecap="round" />
        {inside ? (
          <path d={rayInside(slope)} stroke={C.amber} strokeWidth={3.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        ) : (
          <g fill="none" strokeLinecap="round">
            <path d={`M${START} ${MIDDLE}L${exitX} ${MIDDLE - HALF}`} stroke={C.amber} strokeWidth={3.5} />
            <path
              d={`M${exitX} ${MIDDLE - HALF}l${(CLADDING + 14) / slope} ${-(CLADDING + 14)}`}
              stroke={C.rose}
              strokeWidth={3}
              strokeDasharray="4 6"
            />
          </g>
        )}
        <text className="viz-text" x={END - 6} y={MIDDLE - HALF - 14} textAnchor="end">
          outer glass
        </text>
        <text className="viz-text" x={END} y={194} textAnchor="end">
          core is the band in the middle
        </text>
      </svg>
    </Figure>
  )
}
