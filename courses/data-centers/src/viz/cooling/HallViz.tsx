import { useState } from 'react'
import { bypassShare, fanPower, inletTemperature } from '../../lib/airflow'
import { RECOMMENDED } from '../../lib/humid-air'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { heatColor, Pointer } from './shared'

const W = 360
const H = 248
const FLOOR = 198
const RACK_TOP = 86
const RACKS = [130, 250]
const RACK_W = 40
const SLOT = 13.4
const GAPS = [2, 5]
const LIMIT = RECOMMENDED.temperature[1]
const slotY = (slot: number) => RACK_TOP + 3 + slot * SLOT

export function HallViz() {
  const [contained, setContained] = useState(false)
  const [blanked, setBlanked] = useState(false)
  const [fanAir, setFanAir] = useState(100)
  const hall = { contained, blanked, fanAir: fanAir / 100 }
  const inlet = inletTemperature(hall)
  const safe = inlet <= LIMIT
  const aisle = heatColor((inlet - 20) / 14)

  return (
    <Figure
      caption="A data hall seen from the side, with two racks cut through. Blue air is cold and rose air is hot. The leaks are invented for this example, and every server gets the same mix. In a real hall the top servers get the hottest air."
      controls={
        <>
          <Toggle label="roof and doors on the cold aisle" checked={contained} onChange={setContained} />
          <Toggle label="blanking panels in the gaps" checked={blanked} onChange={setBlanked} />
          <Slider
            label="air from the cooling unit (% of need)"
            value={fanAir}
            onChange={setFanAir}
            min={100}
            max={180}
            step={5}
            digits={0}
            color={C.blue}
          />
          <Divider />
          <Readout label="air entering the servers" value={`${inlet.toFixed(1)} °C`} color={safe ? C.aqua : C.rose} />
          <Readout label={`${LIMIT} °C or less`} value={safe ? 'yes' : 'too hot'} />
          <Readout label="cold air that misses the servers" value={`${Math.round(bypassShare(hall) * 100)}%`} color={C.blue} />
          <Readout label="fan power" value={`${fanPower(hall.fanAir).toFixed(1)}×`} color={C.amber} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Data hall where servers breathe air of ${inlet.toFixed(1)} degrees`}>
        <rect x={8} y={12} width={344} height={FLOOR - 12} fill={C.rose} opacity={0.16} />
        <rect x={170} y={RACK_TOP} width={80} height={FLOOR - RACK_TOP} fill="var(--surface)" />
        <rect x={170} y={RACK_TOP} width={80} height={FLOOR - RACK_TOP} fill={aisle} opacity={0.35} />
        <rect x={8} y={FLOOR} width={344} height={40} fill={C.blue} opacity={0.3} />
        <path d={`M8 12H352V238H8Z`} fill="none" stroke={C.muted} strokeWidth={2} />
        <line x1={58} x2={352} y1={FLOOR} y2={FLOOR} stroke={C.ink} strokeWidth={3} />
        <line x1={174} x2={246} y1={FLOOR} y2={FLOOR} stroke={C.blue} strokeWidth={4} strokeDasharray="6 5" />

        <rect x={10} y={92} width={48} height={FLOOR - 92} fill="var(--surface-2)" stroke={C.blue} strokeWidth={2} />
        <text className="viz-text" x={34} y={140} textAnchor="middle">
          cooling
        </text>
        <text className="viz-text" x={34} y={155} textAnchor="middle">
          unit
        </text>

        {RACKS.map((x) => (
          <g key={x}>
            <rect x={x} y={RACK_TOP} width={RACK_W} height={FLOOR - RACK_TOP} fill="var(--surface)" stroke={C.ink} strokeWidth={2} />
            {range(8).map((slot) =>
              GAPS.includes(slot) ? (
                <rect
                  key={slot}
                  x={x + 4}
                  y={slotY(slot)}
                  width={RACK_W - 8}
                  height={SLOT - 3}
                  fill={blanked ? C.muted : heatColor(0.9)}
                  opacity={blanked ? 0.8 : 0.3}
                />
              ) : (
                <rect key={slot} x={x + 4} y={slotY(slot)} width={RACK_W - 8} height={SLOT - 3} rx={2} fill={C.violet} opacity={0.55} />
              ),
            )}
          </g>
        ))}

        <Pointer
          color={C.blue}
          width={4}
          points={[
            [34, 200],
            [34, 212],
            [160, 212],
          ]}
        />
        {[181, 239].map((x) => (
          <Pointer
            key={x}
            color={C.blue}
            points={[
              [x, 214],
              [x, 172],
            ]}
          />
        ))}
        <Pointer
          color={C.rose}
          points={[
            [126, 160],
            [94, 160],
            [94, 120],
          ]}
        />
        <Pointer
          color={C.rose}
          points={[
            [294, 160],
            [322, 160],
            [322, 120],
          ]}
        />
        <Pointer
          color={C.rose}
          width={4}
          points={[
            [330, 32],
            [34, 32],
            [34, 86],
          ]}
        />
        {contained ? (
          <rect x={RACKS[0]} y={RACK_TOP - 8} width={RACKS[1] + RACK_W - RACKS[0]} height={8} fill={C.aqua} />
        ) : (
          [190, 230].map((x, i) => (
            <Pointer
              key={x}
              color={C.rose}
              points={[
                [i ? 274 : 146, 66],
                [x, 66],
                [x, 104],
              ]}
            />
          ))
        )}
        {!blanked && (
          <>
            {GAPS.map((slot) => (
              <g key={slot}>
                <Pointer
                  color={C.rose}
                  points={[
                    [118, slotY(slot) + 5],
                    [184, slotY(slot) + 5],
                  ]}
                />
                <Pointer
                  color={C.rose}
                  points={[
                    [302, slotY(slot) + 5],
                    [236, slotY(slot) + 5],
                  ]}
                />
              </g>
            ))}
          </>
        )}
        <text className="viz-text" x={210} y={138} textAnchor="middle" style={{ fill: C.ink, fontWeight: 600 }}>
          {inlet.toFixed(1)} °C
        </text>
        <text className="viz-text" x={210} y={153} textAnchor="middle">
          cold aisle
        </text>
        <text className="viz-text" x={94} y={190} textAnchor="middle">
          hot aisle
        </text>
        <text className="viz-text" x={321} y={190} textAnchor="middle">
          hot aisle
        </text>
        <text className="viz-text" x={270} y={228} textAnchor="middle">
          space under the floor
        </text>
      </svg>
    </Figure>
  )
}
