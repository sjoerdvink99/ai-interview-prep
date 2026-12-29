import { useState } from 'react'
import { range } from '@core/lib/math'
import { Figure, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Pointer } from './shared'

const WAYS = {
  'cold plate': 'A metal plate with tiny channels sits on the chip. The coolant flows through the plate and never touches the electronics.',
  'liquid bath':
    'The whole server hangs in a tank of special oil that does not conduct electricity. Pumps move the warm oil to a heat exchanger.',
  'boiling bath':
    'The liquid in the tank boils at a low temperature. Bubbles carry the heat up, touch a cold pipe, turn back into drops and fall down.',
} as const
type Way = keyof typeof WAYS
const NAMES = Object.keys(WAYS) as Way[]

function ColdPlate() {
  return (
    <>
      <rect x={40} y={172} width={280} height={14} rx={2} fill={C.aqua} opacity={0.45} />
      <rect x={120} y={148} width={120} height={24} fill={C.violet} />
      <text className="viz-text" x={180} y={165} textAnchor="middle" style={{ fill: 'var(--surface)' }}>
        chip
      </text>
      <rect x={96} y={96} width={168} height={52} rx={4} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
      {range(12).map((i) => (
        <rect key={i} x={104 + i * 13} y={106} width={7} height={34} rx={2} fill={`color-mix(in srgb, ${C.rose} ${i * 8}%, ${C.blue})`} />
      ))}
      <Pointer
        color={C.blue}
        width={7}
        points={[
          [30, 60],
          [108, 60],
          [108, 96],
        ]}
      />
      <Pointer
        color={C.rose}
        width={7}
        points={[
          [252, 96],
          [252, 60],
          [330, 60],
        ]}
      />
      <text className="viz-text" x={30} y={44}>
        coolant in
      </text>
      <text className="viz-text" x={330} y={44} textAnchor="end">
        coolant out
      </text>
      <text className="viz-text" x={40} y={204}>
        circuit board
      </text>
      <text className="viz-text" x={272} y={126}>
        cold plate
      </text>
    </>
  )
}

function Tank({ boiling }: { boiling: boolean }) {
  const surface = boiling ? 92 : 62
  return (
    <>
      <rect x={60} y={surface} width={240} height={196 - surface} fill={boiling ? C.aqua : C.amber} opacity={0.25} />
      <path d="M60 30V196H300V30" fill="none" stroke={C.ink} strokeWidth={3} />
      {range(4).map((i) => (
        <g key={i}>
          <rect x={86 + i * 52} y={106} width={10} height={78} fill={C.aqua} opacity={0.6} />
          <rect x={96 + i * 52} y={126} width={9} height={36} fill={C.violet} />
          {boiling &&
            range(4).map((b) => (
              <circle
                key={b}
                cx={111 + i * 52 + (b % 2) * 6}
                cy={154 - b * 15}
                r={3 + b * 0.7}
                fill="var(--surface)"
                stroke={C.rose}
                strokeWidth={1.5}
              />
            ))}
        </g>
      ))}
      {boiling ? (
        <>
          <path d="M40 48H320" stroke={C.blue} strokeWidth={8} />
          {range(5).map((i) => (
            <path key={i} d={`M${84 + i * 48} 58q6 9 0 13q-6 -4 0 -13Z`} fill={C.blue} />
          ))}
          <text className="viz-text" x={180} y={24} textAnchor="middle">
            cold pipe turns vapor into drops
          </text>
        </>
      ) : (
        <>
          <Pointer
            color={C.rose}
            width={6}
            points={[
              [286, 78],
              [346, 78],
            ]}
          />
          <Pointer
            color={C.blue}
            width={6}
            points={[
              [346, 182],
              [286, 182],
            ]}
          />
          <text className="viz-text" x={180} y={50} textAnchor="middle">
            servers hang in oil
          </text>
        </>
      )}
    </>
  )
}

export function WaysViz() {
  const [way, setWay] = useState<Way>('cold plate')
  return (
    <Figure
      caption="Three ways to bring liquid to a chip. Chips are violet."
      controls={
        <>
          <Segmented options={NAMES} value={way} onChange={setWay} />
          <p aria-live="polite">{WAYS[way]}</p>
        </>
      }
    >
      <svg viewBox="0 0 360 212" role="img" aria-label={WAYS[way]}>
        {way === 'cold plate' ? <ColdPlate /> : <Tank boiling={way === 'boiling bath'} />}
      </svg>
    </Figure>
  )
}
