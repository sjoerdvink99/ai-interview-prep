import { useState, type ReactNode } from 'react'
import {
  BRIEFS,
  CLIMATES,
  COOLINGS,
  planSite,
  POWER_GRIDS,
  REDUNDANCIES,
  type Climate,
  type Cooling,
  type PowerGrid,
  type Redundancy,
  type SiteDesign,
} from '../../lib/design'
import { fmtAbout } from '../../lib/building'
import { fmtEnergy } from '../../lib/facility'
import { ControlLabel, Divider, Figure, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const GROUND = 178
const FREE: SiteDesign = { itMW: 50, climate: 'mild', cooling: 'chillers', redundancy: 'n1', grid: 'us' }

const money = (dollars: number) => (dollars >= 1e9 ? `$${(dollars / 1e9).toFixed(1)} billion` : `$${Math.round(dollars / 1e6)} million`)
const liters = (l: number) => (l >= 1e9 ? `${(l / 1e9).toFixed(1)} billion L` : `${Math.round(l / 1e6)} million L`)
const time = (hours: number) => (hours >= 1.5 ? `${hours.toFixed(0)} hours` : `${Math.round(hours * 60)} minutes`)

function Weather({ climate }: { climate: Climate }) {
  if (climate === 'cold')
    return (
      <g stroke={C.blue} strokeWidth={1.8}>
        {[150, 190, 236, 282, 330].map((x, i) => (
          <path key={x} d={`M${x - 5} ${20 + (i % 2) * 16}h10m-5 -5v10m-4 -9l8 8m0 -8l-8 8`} />
        ))}
      </g>
    )
  const hot = climate !== 'mild'
  return (
    <g>
      <circle cx={326} cy={28} r={hot ? 17 : 12} fill={C.amber} opacity={hot ? 1 : 0.6} />
      {climate !== 'hot and dry' && <path d="M268 36a9 9 0 0 1 9 -12a13 13 0 0 1 24 0a9 9 0 0 1 5 12Z" fill={C.muted} opacity={0.55} />}
      {climate === 'hot and humid' &&
        [276, 287, 298].map((x) => <path key={x} d={`M${x} 42l-3 8`} stroke={C.blue} strokeWidth={2.5} strokeLinecap="round" />)}
    </g>
  )
}

function Source({ grid }: { grid: PowerGrid }) {
  if (grid === 'clean')
    return (
      <g>
        <path d={`M8 ${GROUND}V${GROUND - 52}h26l16 52Z`} fill={C.muted} />
        <rect x={2} y={GROUND - 44} width={8} height={44} fill={C.blue} />
        <path d={`M36 ${GROUND - 38}q14 8 18 38`} fill="none" stroke={C.blue} strokeWidth={5} />
      </g>
    )
  const plant = (
    <g>
      <rect x={6} y={GROUND - 26} width={44} height={26} fill={C.muted} />
      <path d={`M12 ${GROUND - 26}l3 -38h9l3 38Z`} fill={C.muted} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={22 + i * 9} cy={GROUND - 72 - i * 9} r={5 + i * 2.5} fill={C.muted} opacity={grid === 'coal' ? 0.65 : 0.25} />
      ))}
    </g>
  )
  return (
    <g>
      {plant}
      {grid === 'us' && (
        <g stroke={C.aqua} strokeWidth={2.5} strokeLinecap="round">
          <path d={`M42 ${GROUND - 26}V${GROUND - 60}M42 ${GROUND - 60}l11 -5M42 ${GROUND - 60}l-10 -6M42 ${GROUND - 60}l1 12`} />
        </g>
      )}
    </g>
  )
}

function RoofUnit({ cooling, x, y }: { cooling: Cooling; x: number; y: number }) {
  if (cooling === 'evaporation')
    return (
      <g>
        <path d={`M${x} ${y}l3 -18h14l3 18Z`} fill={C.blue} />
        <path
          d={`M${x + 7} ${y - 21}q-4 -6 0 -10t0 -10M${x + 13} ${y - 21}q-4 -6 0 -10t0 -10`}
          fill="none"
          stroke={C.blue}
          strokeWidth={2}
          opacity={0.45}
        />
      </g>
    )
  if (cooling === 'chillers')
    return (
      <g>
        <rect x={x} y={y - 16} width={20} height={16} rx={2} fill={C.blue} />
        <circle cx={x + 10} cy={y - 8} r={5} fill="var(--surface)" />
      </g>
    )
  return (
    <g>
      <rect x={x} y={y - 9} width={20} height={6} fill={C.blue} />
      <path d={`M${x + 3} ${y - 3}v3m14 -3v3`} stroke={C.blue} strokeWidth={2} />
      <path d={`M${x + 4} ${y - 12}h12`} stroke={C.muted} strokeWidth={2} />
    </g>
  )
}

function SiteDrawing({ design, pue, siteWater }: { design: SiteDesign; pue: number; siteWater: number }) {
  const size = Math.log10(design.itMW) / Math.log10(300)
  const width = 74 + size * 78
  const left = 104
  const roof = GROUND - 62
  const units = Math.max(2, Math.floor((width - 8) / 26))
  const racks = Math.floor((width - 12) / 11)
  const { units: base, spares, copies } = REDUNDANCIES[design.redundancy]
  const generators = (base + spares) * copies
  const tank = Math.min(1, Math.sqrt(siteWater / 2.5e9))
  return (
    <svg viewBox="0 0 360 226" role="img" aria-label={`A ${design.itMW} megawatt site with a PUE of ${pue.toFixed(2)}`}>
      <Weather climate={design.climate} />
      <Source grid={design.grid} />
      <path d={`M54 ${GROUND - 14}H${left}`} stroke={C.amber} strokeWidth={4} />
      <rect x={left} y={roof} width={width} height={62} fill="var(--surface-2)" stroke={C.ink} strokeWidth={2} />
      {Array.from({ length: racks }, (_, i) => (
        <rect key={i} x={left + 7 + i * 11} y={roof + 16} width={7} height={38} rx={1} fill={C.violet} />
      ))}
      {Array.from({ length: units }, (_, i) => (
        <RoofUnit key={i} cooling={design.cooling} x={left + 5 + i * 26} y={roof} />
      ))}
      {Array.from({ length: generators }, (_, i) => (
        <rect
          key={i}
          x={274 + (i % 4) * 19}
          y={GROUND - 16 - Math.floor(i / 4) * 20}
          width={15}
          height={14}
          rx={2}
          fill={C.amber}
          opacity={i < base ? 1 : 0.55}
        />
      ))}
      <text className="viz-text" x={311} y={GROUND - (generators > 4 ? 44 : 24)} textAnchor="middle">
        generators
      </text>
      <line x1={2} x2={358} y1={GROUND} y2={GROUND} stroke={C.muted} strokeWidth={2} />
      <text className="viz-text" x={6} y={GROUND + 16}>
        grid
      </text>
      <text className="viz-text" x={left} y={GROUND + 16}>
        {design.itMW} MW of computers
      </text>
      <text className="viz-text" x={6} y={GROUND + 40}>
        water on site
      </text>
      <rect x={left} y={GROUND + 29} width={248} height={13} rx={6} fill="var(--surface-2)" />
      <rect x={left} y={GROUND + 29} width={248 * tank} height={13} rx={6} fill={C.blue} />
    </svg>
  )
}

function Result({ name, value, note, color }: { name: string; value: ReactNode; note: string; color: string }) {
  return (
    <div style={{ borderTop: `3px solid ${color}`, paddingTop: 6, minWidth: 0 }}>
      <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{name}</div>
      <strong style={{ fontSize: 16, lineHeight: 1.3 }}>{value}</strong>
      <div style={{ fontSize: 12.5, lineHeight: 1.4, color: 'var(--muted)' }}>{note}</div>
    </div>
  )
}

const optionsOf = <K extends string>(record: Record<K, { label: string }>) =>
  (Object.keys(record) as K[]).map((value) => ({ value, label: record[value].label }))

export function DesignViz() {
  const [briefId, setBriefId] = useState('free')
  const [design, setDesign] = useState<SiteDesign>(FREE)
  const brief = BRIEFS.find((entry) => entry.id === briefId)
  const plan = planSite(design)
  const change = (part: Partial<SiteDesign>) => setDesign({ ...design, ...part })
  const isFixed = (key: keyof SiteDesign) => brief !== undefined && key in brief.fixed
  const met = brief?.goals.filter((goal) => goal.met(plan, design)).length

  const choose = (id: string) => {
    setBriefId(id)
    setDesign(BRIEFS.find((entry) => entry.id === id)?.start ?? FREE)
  }

  const fixedNote = (value: string) => <span style={{ color: 'var(--muted)' }}>{value}, set by the brief</span>

  return (
    <Figure
      caption="All results are for one year and are rounded estimates. The assumptions are listed under the figure."
      controls={
        <>
          <ControlLabel>Brief</ControlLabel>
          <Segmented
            options={[{ value: 'free', label: 'free play' }, ...BRIEFS.map((entry, i) => ({ value: entry.id, label: `brief ${i + 1}` }))]}
            value={briefId}
            onChange={choose}
          />
          <Divider />
          {isFixed('itMW') ? (
            <>
              <ControlLabel>Size</ControlLabel>
              {fixedNote(`${design.itMW} MW`)}
            </>
          ) : (
            <Slider
              label="computers (MW)"
              value={design.itMW}
              onChange={(itMW) => change({ itMW })}
              min={5}
              max={300}
              step={5}
              digits={0}
              color={C.violet}
            />
          )}
          <ControlLabel>Climate</ControlLabel>
          {isFixed('climate') ? (
            fixedNote(design.climate)
          ) : (
            <Segmented options={CLIMATES} value={design.climate} onChange={(climate) => change({ climate })} />
          )}
          <ControlLabel>Cooling</ControlLabel>
          <Segmented<Cooling> options={optionsOf(COOLINGS)} value={design.cooling} onChange={(cooling) => change({ cooling })} />
          <ControlLabel>Spare equipment</ControlLabel>
          <Segmented<Redundancy>
            options={optionsOf(REDUNDANCIES)}
            value={design.redundancy}
            onChange={(redundancy) => change({ redundancy })}
          />
          <ControlLabel>Grid</ControlLabel>
          {isFixed('grid') ? (
            fixedNote(POWER_GRIDS[design.grid].label)
          ) : (
            <Segmented<PowerGrid> options={optionsOf(POWER_GRIDS)} value={design.grid} onChange={(grid) => change({ grid })} />
          )}
        </>
      }
    >
      <div style={{ width: '100%', display: 'grid', gap: 16 }}>
        <SiteDrawing design={design} pue={plan.pue} siteWater={plan.siteWater} />
        {brief && (
          <div aria-live="polite" style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '10px 14px', fontSize: 14 }}>
            <strong>{met === brief.goals.length ? `${brief.title}, solved` : brief.title}</strong>
            {brief.goals.map((goal) => {
              const ok = goal.met(plan, design)
              return (
                <div key={goal.label} style={{ display: 'flex', gap: 8, lineHeight: 1.6 }}>
                  <span style={{ color: ok ? C.aqua : C.rose, fontWeight: 700 }} aria-label={ok ? 'met' : 'not met'}>
                    {ok ? '✓' : '✗'}
                  </span>
                  {goal.label}
                </div>
              )
            })}
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 14 }}>
          <Result name="PUE" value={plan.pue.toFixed(2)} note={`${plan.siteMW.toFixed(0)} MW for the site`} color={C.amber} />
          <Result name="energy" value={fmtEnergy(plan.kWh * 1000)} note={`like ${fmtAbout(plan.homes)} US homes`} color={C.amber} />
          <Result
            name="water on site"
            value={liters(plan.siteWater)}
            note={`${liters(plan.gridWater)} more at power plants`}
            color={C.blue}
          />
          <Result name="carbon" value={`${fmtAbout(plan.tonsCO2)} tons`} note="CO₂ from the grid power" color={C.muted} />
          <Result name="building" value={money(plan.buildCost)} note={`${money(plan.itCost)} more for computers`} color={C.aqua} />
          <Result name="cost a year" value={money(plan.yearlyCost)} note={`${money(plan.powerBill)} is electricity`} color={C.aqua} />
          <Result name="down" value={time(plan.downtime)} note="expected in a year" color={C.rose} />
        </div>
      </div>
    </Figure>
  )
}
