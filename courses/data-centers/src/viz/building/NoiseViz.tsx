import { useState } from 'react'
import { NOISE_LIMIT_DB, noiseAt } from '../../lib/building'
import { Divider, Figure, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const GROUND = 150
const SOURCE = 96
const compare = (db: number) => (db >= 60 ? 'talking nearby' : db >= 50 ? 'light traffic' : db >= 40 ? 'a quiet library' : 'a whisper')

export function NoiseViz() {
  const [units, setUnits] = useState(40)
  const [meters, setMeters] = useState(300)
  const [wall, setWall] = useState(false)
  const db = noiseAt(units, meters, wall)
  const over = db > NOISE_LIMIT_DB
  const house = SOURCE + 40 + ((meters - 100) / 900) * 190
  const waves = Array.from({ length: 6 }, (_, i) => 26 + i * 40)

  return (
    <Figure
      caption="Cooling units on a roof and one house. Each unit makes 70 dB at 10 meters. That number, the 10 dB for the wall and the 55 dB limit are chosen for the example. Real sites also depend on wind, hills and the kind of sound."
      controls={
        <>
          <Slider label="cooling units" value={units} onChange={setUnits} min={5} max={160} step={5} digits={0} color={C.blue} />
          <Slider
            label="distance to the house (m)"
            value={meters}
            onChange={setMeters}
            min={100}
            max={1000}
            step={50}
            digits={0}
            color={C.orange}
          />
          <Toggle label="sound wall around the units" checked={wall} onChange={setWall} />
          <Divider />
          <Readout label="noise at the house" value={`${db.toFixed(0)} dB`} color={over ? C.rose : C.aqua} />
          <Readout label="about as loud as" value={compare(db)} />
          <Readout label="under the 55 dB limit" value={over ? 'no' : 'yes'} color={over ? C.rose : C.aqua} />
        </>
      }
    >
      <svg viewBox="0 0 360 214" role="img" aria-label={`${db.toFixed(0)} decibels at a house ${meters} meters away`}>
        {waves.map((r, i) => (
          <path
            key={r}
            d={`M${SOURCE - 2 + r * 0.78} ${GROUND - 68 - r * 0.28}Q${SOURCE + r * 1.12} ${GROUND - 40 - r * 0.1} ${SOURCE - 2 + r} ${GROUND - 6}`}
            fill="none"
            stroke={over ? C.rose : C.aqua}
            strokeWidth={Math.max(0.8, 4 - i * 0.55)}
            opacity={(wall ? 0.35 : 0.75) - i * 0.05}
          />
        ))}
        <rect x={8} y={GROUND - 60} width={SOURCE - 8} height={60} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={units >= (i + 1) * 10 || i === 0 ? 1 : 0.2}>
            <rect x={13 + i * 20} y={GROUND - 76} width={16} height={16} rx={2} fill={C.blue} opacity={0.8} />
            <circle cx={21 + i * 20} cy={GROUND - 68} r={5} fill="var(--surface)" />
          </g>
        ))}
        {wall && <rect x={SOURCE - 1} y={GROUND - 92} width={7} height={92} fill={C.muted} />}
        <line x1={4} x2={356} y1={GROUND} y2={GROUND} stroke={C.muted} strokeWidth={2} />
        <g transform={`translate(${house} ${GROUND})`}>
          <rect x={-15} y={-24} width={30} height={24} fill="var(--surface)" stroke={C.ink} strokeWidth={2} />
          <path d="M-20 -23L0 -42L20 -23Z" fill={C.orange} />
          <rect x={-4} y={-14} width={9} height={14} fill={C.orange} opacity={0.5} />
        </g>
        <path d={`M${SOURCE + 6} ${GROUND + 14}H${house}m-5 -4l5 4l-5 4`} fill="none" stroke={C.muted} strokeWidth={1.5} />
        <text className="viz-text" x={8} y={GROUND + 19}>
          data center
        </text>
        <text className="viz-text" x={Math.max(150, (SOURCE + house) / 2)} y={GROUND + 32} textAnchor="middle">
          {meters} m
        </text>
        <text className="viz-word" x={180} y={GROUND + 56} textAnchor="middle" fill={over ? C.rose : C.aqua}>
          {db.toFixed(0)} dB at the house
        </text>
      </svg>
    </Figure>
  )
}
