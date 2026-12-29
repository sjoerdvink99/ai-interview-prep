import { useState } from 'react'
import { LEVELS, humanTime, type LevelId } from '../../lib/storage'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Press } from './Press'

const COLORS: Record<LevelId, string> = { memory: C.violet, flash: C.aqua, disk: C.blue, tape: C.orange }
const ROW = 58

function Icon({ id }: { id: LevelId }) {
  const color = COLORS[id]
  if (id === 'memory')
    return (
      <g fill={color}>
        <rect x={0} y={10} width={48} height={16} rx={2} opacity={0.35} />
        {[4, 15, 26, 37].map((x) => (
          <rect key={x} x={x} y={13} width={7} height={8} />
        ))}
        <rect x={3} y={27} width={42} height={3} />
      </g>
    )
  if (id === 'flash')
    return (
      <g fill={color}>
        <rect x={4} y={6} width={40} height={26} rx={4} opacity={0.35} />
        <rect x={10} y={11} width={12} height={16} rx={1} />
        <rect x={26} y={11} width={12} height={16} rx={1} />
      </g>
    )
  if (id === 'disk')
    return (
      <g>
        <rect x={6} y={2} width={36} height={36} rx={4} fill={color} opacity={0.35} />
        <circle cx={24} cy={19} r={13} fill="none" stroke={color} strokeWidth={3} />
        <circle cx={24} cy={19} r={3} fill={color} />
        <path d="M37 34L27 22" stroke={color} strokeWidth={3} strokeLinecap="round" />
      </g>
    )
  return (
    <g>
      <rect x={2} y={4} width={44} height={32} rx={4} fill={color} opacity={0.35} />
      {[15, 33].map((x) => (
        <circle key={x} cx={x} cy={19} r={7} fill="none" stroke={color} strokeWidth={3} />
      ))}
      <path d="M15 28H33" stroke={color} strokeWidth={2} />
    </g>
  )
}

export function StorageLadderViz() {
  const [selected, setSelected] = useState<LevelId>('memory')
  const level = LEVELS.find(({ id }) => id === selected) ?? LEVELS[0]

  return (
    <Figure
      caption="The storage ladder. The times on the right are stretched so that memory answers in one second. The readouts give the real numbers for one device of each kind."
      controls={
        <>
          <Segmented options={LEVELS.map(({ id, name }) => ({ value: id, label: name }))} value={selected} onChange={setSelected} />
          <Divider />
          <Readout label="real wait" value={level.wait} color={COLORS[selected]} />
          <Readout label="reads per second" value={level.speed.replace('/s', '')} />
          <Readout label="one device holds" value={level.capacity} />
        </>
      }
    >
      <svg viewBox="0 0 360 248" role="img" aria-label={`${level.name} answers after ${level.wait}`}>
        <path d="M10 4V244M350 4V244" stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        {LEVELS.map(({ id, name, waitSeconds }, i) => (
          <Press key={id} label={name} pressed={id === selected} onPress={() => setSelected(id)}>
            <rect
              x={14}
              y={8 + i * ROW}
              width={332}
              height={ROW - 6}
              rx={6}
              fill={COLORS[id]}
              fillOpacity={id === selected ? 0.16 : 0.03}
              stroke={id === selected ? COLORS[id] : 'none'}
            />
            <line x1={10} x2={350} y1={8 + (i + 1) * ROW - 4} y2={8 + (i + 1) * ROW - 4} stroke={C.muted} strokeWidth={3} />
            <g transform={`translate(26 ${14 + i * ROW})`}>
              <Icon id={id} />
            </g>
            <text x={92} y={38 + i * ROW} fontSize={14} fontWeight={600} fill={C.ink}>
              {name}
            </text>
            <text x={334} y={38 + i * ROW} fontSize={14} textAnchor="end" fill={C.ink}>
              {humanTime(waitSeconds)}
            </text>
          </Press>
        ))}
      </svg>
    </Figure>
  )
}
