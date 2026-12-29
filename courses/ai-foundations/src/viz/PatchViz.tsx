import { useState } from 'react'
import { range } from '@core/lib/math'
import { patchCount } from '../lib/transformer'
import { Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const IMAGE = 224
const PATCHES = ['56', '32', '16', '8'] as const

export function PatchViz() {
  const [patch, setPatch] = useState<(typeof PATCHES)[number]>('56')
  const [picked, setPicked] = useState(5)
  const size = Number(patch)
  const side = IMAGE / size
  const tokens = patchCount(IMAGE, size)
  const cell = Math.min(picked, tokens - 1)
  const [px, py] = [(cell % side) * size, Math.floor(cell / side) * size]

  return (
    <Figure
      caption="A picture of 224 by 224 pixels, cut into square patches. Click a patch. Its pixels are written as one long list, and a learned matrix turns that list into one token vector."
      controls={
        <>
          <div className="viz-text">Patch size in pixels</div>
          <Segmented
            options={PATCHES}
            value={patch}
            onChange={(next) => {
              setPatch(next)
              setPicked(0)
            }}
          />
          <Readout label="\text{tokens}" value={tokens} color={C.blue} />
          <Readout label="\text{numbers per patch}" value={(size * size * 3).toLocaleString('en-US')} />
          <Readout label="\text{pairs in attention}" value={(tokens * tokens).toLocaleString('en-US')} color={C.orange} />
          <Readout label="\text{selected token}" value={`${cell + 1} of ${tokens}`} />
        </>
      }
    >
      <svg viewBox={`0 0 ${IMAGE} ${IMAGE}`} style={{ maxWidth: 400 }}>
        <rect width={IMAGE} height={IMAGE} fill="#a8d4f2" />
        <circle cx={176} cy={46} r={22} fill="#ffd257" />
        <path d="M0 150 L70 70 L130 140 L165 105 L224 160 V224 H0 Z" fill="#7f9db0" />
        <path d="M52 91 L70 70 L86 89 L70 98 Z" fill="#ffffff" />
        <rect y={158} width={IMAGE} height={66} fill="#6fb26a" />
        <rect x={120} y={128} width={56} height={46} fill="#e8d3b0" />
        <path d="M112 130 L148 98 L184 130 Z" fill="#b5533c" />
        <rect x={140} y={148} width={16} height={26} fill="#6d4a34" />
        <rect x={42} y={148} width={8} height={30} fill="#6d4a34" />
        <circle cx={46} cy={136} r={20} fill="#3f8446" />
        <g stroke="#ffffff" strokeOpacity={0.8} strokeWidth={size > 8 ? 1.2 : 0.5}>
          {range(side - 1).map((i) => (
            <g key={i}>
              <line x1={(i + 1) * size} x2={(i + 1) * size} y2={IMAGE} />
              <line y1={(i + 1) * size} y2={(i + 1) * size} x2={IMAGE} />
            </g>
          ))}
        </g>
        {range(tokens).map((i) => (
          <rect
            key={i}
            x={(i % side) * size}
            y={Math.floor(i / side) * size}
            width={size}
            height={size}
            fill="transparent"
            className="clickable"
            onClick={() => setPicked(i)}
          />
        ))}
        <rect x={px} y={py} width={size} height={size} fill="none" stroke={C.orange} strokeWidth={3} pointerEvents="none" />
      </svg>
    </Figure>
  )
}
