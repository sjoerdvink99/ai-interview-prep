import { useState } from 'react'
import { range } from '@core/lib/math'
import { LEAVES, SPINES, pathsBetween } from '../../lib/network'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Press } from './Press'

const SPINE_Y = 44
const LEAF_Y = 134
const RACK_Y = 160
const at = (i: number) => 48 + i * 88
const ALL_UP = range(SPINES).map(() => true)

function Switch({ x, y, up }: { x: number; y: number; up: boolean }) {
  return (
    <g>
      <rect
        x={x - 32}
        y={y - 11}
        width={64}
        height={22}
        rx={4}
        fill={up ? C.orange : 'var(--surface-2)'}
        stroke={up ? C.orange : C.rose}
        strokeDasharray={up ? undefined : '3 3'}
      />
      {up ? (
        range(5).map((i) => <rect key={i} x={x - 24 + i * 10} y={y - 3} width={7} height={6} rx={1} fill="var(--surface)" />)
      ) : (
        <path d={`M${x - 6} ${y - 6}l12 12m0 -12l-12 12`} stroke={C.rose} strokeWidth={3} strokeLinecap="round" />
      )}
    </g>
  )
}

export function LeafSpineViz() {
  const [to, setTo] = useState('2')
  const [spineUp, setSpineUp] = useState<readonly boolean[]>(ALL_UP)
  const [leafUp, setLeafUp] = useState(true)
  const target = Number(to) - 1
  const paths = pathsBetween(spineUp, leafUp, true)
  const flip = (spine: number) => setSpineUp(spineUp.map((up, i) => (i === spine ? !up : up)))

  return (
    <Figure
      caption="Four racks, each with its own leaf switch, joined by four spine switches. The bold line is one message. The thinner orange lines are the other paths it could take. Click a switch to break it."
      controls={
        <>
          <ControlLabel>Rack 1 sends to rack</ControlLabel>
          <Segmented options={['2', '3', '4']} value={to} onChange={setTo} />
          <Divider />
          {spineUp.map((up, i) => (
            <Toggle key={i} label={`spine ${i + 1} works`} checked={up} onChange={() => flip(i)} />
          ))}
          <Toggle label="leaf 1 works" checked={leafUp} onChange={setLeafUp} />
          <Divider />
          <Readout label="paths left" value={`${paths.length} of ${SPINES}`} color={C.orange} />
          <Readout label="speed left" value={`${(paths.length / SPINES) * 100}%`} />
        </>
      }
    >
      <svg viewBox="0 0 360 262" aria-label={`${paths.length} of ${SPINES} paths work between rack 1 and rack ${to}`}>
        <text className="viz-text" x={180} y={18} textAnchor="middle">
          spine switches
        </text>
        {range(SPINES).map((spine) =>
          range(LEAVES).map((leaf) => {
            const live = paths.includes(spine) && (leaf === 0 || leaf === target)
            const chosen = live && spine === paths[0]
            const broken = !spineUp[spine] || (leaf === 0 && !leafUp)
            return (
              <line
                key={`${spine}-${leaf}`}
                x1={at(spine)}
                y1={SPINE_Y + 11}
                x2={at(leaf)}
                y2={LEAF_Y - 11}
                stroke={live ? C.orange : C.faint}
                strokeWidth={chosen ? 5 : live ? 2 : 1}
                opacity={broken ? 0.25 : live && !chosen ? 0.6 : 1}
              />
            )
          }),
        )}
        {range(SPINES).map((spine) => (
          <Press key={spine} label={`Spine ${spine + 1}`} pressed={!spineUp[spine]} onPress={() => flip(spine)}>
            <Switch x={at(spine)} y={SPINE_Y} up={spineUp[spine]} />
          </Press>
        ))}
        {range(LEAVES).map((leaf) => {
          const active = paths.length > 0 && (leaf === 0 || leaf === target)
          return (
            <g key={leaf}>
              <rect
                x={at(leaf) - 36}
                y={LEAF_Y - 18}
                width={72}
                height={106}
                rx={5}
                fill="none"
                stroke={active ? C.orange : C.muted}
                strokeWidth={active ? 2.5 : 1.25}
              />
              {range(6).map((i) => (
                <rect
                  key={i}
                  x={at(leaf) - 30}
                  y={RACK_Y + i * 10}
                  width={60}
                  height={7}
                  rx={1}
                  fill={C.violet}
                  opacity={active && i === 2 ? 1 : 0.35}
                />
              ))}
              <text className="viz-text" x={at(leaf)} y={240} textAnchor="middle">
                rack {leaf + 1}
              </text>
            </g>
          )
        })}
        <Press label="Leaf 1" pressed={!leafUp} onPress={() => setLeafUp(!leafUp)}>
          <Switch x={at(0)} y={LEAF_Y} up={leafUp} />
        </Press>
        {range(LEAVES - 1).map((i) => (
          <Switch key={i} x={at(i + 1)} y={LEAF_Y} up />
        ))}
      </svg>
    </Figure>
  )
}
