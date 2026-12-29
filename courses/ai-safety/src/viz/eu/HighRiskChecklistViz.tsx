import { useState } from 'react'
import { ControlLabel, Divider, Figure, Readout, Segmented, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const PROVIDER = [
  { label: 'risk management system', ref: 'Art. 9' },
  { label: 'data and bias checks', ref: 'Art. 10' },
  { label: 'technical documentation', ref: 'Art. 11' },
  { label: 'automatic logging', ref: 'Art. 12' },
  { label: 'instructions for use', ref: 'Art. 13' },
  { label: 'human oversight design', ref: 'Art. 14' },
  { label: 'accuracy, robustness', ref: 'Art. 15' },
  { label: 'quality management system', ref: '' },
  { label: 'conformity assessment', ref: '' },
  { label: 'declaration and CE mark', ref: '' },
  { label: 'register in EU database', ref: '' },
]

const DEPLOYER = [
  { label: 'use as instructed', ref: '' },
  { label: 'trained human overseers', ref: '' },
  { label: 'monitor and report risks', ref: '' },
  { label: 'keep logs 6+ months', ref: '' },
  { label: 'inform staff, applicants', ref: '' },
  { label: 'rights impact (FRIA)', ref: 'Art. 27', publicOnly: true },
]

const NARROW_PROVIDER = new Set([2, 10])

type Mode = 'ranks' | 'formats'

const W = 460
const COL = 222
const TOP = 30
const ROW = 28
const TILE = 24
const GATE_Y = TOP + PROVIDER.length * ROW + 14
const H = GATE_Y + 58

export function HighRiskChecklistViz() {
  const [mode, setMode] = useState<Mode>('ranks')
  const [publicBody, setPublicBody] = useState(false)
  const [prov, setProv] = useState<boolean[]>(PROVIDER.map((_, i) => i < 4))
  const [dep, setDep] = useState<boolean[]>(DEPLOYER.map(() => false))

  const highRisk = mode === 'ranks'
  const provNeeded = PROVIDER.map((_, i) => highRisk || NARROW_PROVIDER.has(i))
  const depNeeded = DEPLOYER.map((d) => highRisk && (!d.publicOnly || publicBody))
  const provMissing = provNeeded.filter((n, i) => n && !prov[i]).length
  const depMissing = depNeeded.filter((n, i) => n && !dep[i]).length
  const market = provMissing === 0
  const inUse = market && depMissing === 0

  const tile = (x: number, y: number, label: string, ref: string, needed: boolean, done: boolean, onClick: () => void, key: string) => {
    const color = !needed ? C.faint : done ? C.aqua : C.rose
    return (
      <g key={key} className="clickable" onClick={needed ? onClick : undefined} opacity={needed ? 1 : 0.45}>
        <rect
          x={x}
          y={y}
          width={COL}
          height={TILE}
          rx={6}
          fill={needed && done ? C.aqua : 'none'}
          fillOpacity={0.18}
          stroke={color}
          strokeWidth={1.5}
          strokeDasharray={needed ? undefined : '3 3'}
        />
        <text className="viz-text" x={x + 10} y={y + 16} fill={needed ? C.ink : C.muted}>
          {needed ? (done ? '✓ ' : '○ ') : ''}
          {label}
        </text>
        <text className="viz-text" x={x + COL - 8} y={y + 16} textAnchor="end" fill={C.muted}>
          {needed ? ref : ''}
        </text>
      </g>
    )
  }

  const status = !highRisk
    ? market
      ? 'not high-risk: may be sold'
      : 'document the 6(3) assessment first'
    : !market
      ? `blocked: ${provMissing} provider duties missing`
      : depMissing > 0
        ? `on the market; deployer missing ${depMissing}`
        : 'on the market and in lawful use'

  return (
    <Figure
      caption="A fictional CV-screening tool, sold by a provider to an employer. Click a duty to mark it done. The provider’s duties all come before the tool may carry a CE mark and go on the EU market; the employer’s duties as deployer apply when it uses the tool. Switch the tool to one that only formats CVs and most duties fall away through the Article 6(3) filter, but the provider must still document why and register the system. A public-sector employer must also do a fundamental rights impact assessment. Duties for Annex III systems apply from 2 December 2027."
      controls={
        <>
          <ControlLabel>The tool</ControlLabel>
          <Segmented
            options={[
              { value: 'ranks', label: 'ranks candidates' },
              { value: 'formats', label: 'only formats CVs' },
            ]}
            value={mode}
            onChange={setMode}
          />
          <Toggle label="Employer is a public body" checked={publicBody} onChange={setPublicBody} />
          <div className="chip-row">
            <button className="chip" onClick={() => setProv(PROVIDER.map(() => true))}>
              all provider duties
            </button>
            <button className="chip" onClick={() => setDep(DEPLOYER.map(() => true))}>
              all deployer duties
            </button>
            <button
              className="chip"
              onClick={() => {
                setProv(PROVIDER.map(() => false))
                setDep(DEPLOYER.map(() => false))
              }}
            >
              clear
            </button>
          </div>
          <Divider />
          <Readout
            label="tier"
            value={highRisk ? 'high-risk (Annex III)' : 'not high-risk, via 6(3)'}
            color={highRisk ? C.orange : C.muted}
          />
          <Readout label="provider missing" value={`${provMissing}`} color={provMissing ? C.rose : C.aqua} />
          <Readout label="deployer missing" value={`${depMissing}`} color={depMissing ? C.rose : C.aqua} />
          <Readout label="status" value={status} />
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <text className="viz-word" x={0} y={16} fill={C.amber}>
          provider: before the market
        </text>
        <text className="viz-word" x={W - COL} y={16} fill={C.blue}>
          deployer: in use (Art. 26)
        </text>
        {PROVIDER.map((p, i) =>
          tile(
            0,
            TOP + i * ROW,
            !highRisk && i === 2 ? 'document 6(3) assessment' : !highRisk && i === 10 ? 'register (simplified)' : p.label,
            highRisk ? p.ref : '',
            provNeeded[i],
            prov[i],
            () => setProv(prov.map((v, k) => (k === i ? !v : v))),
            `p${i}`,
          ),
        )}
        {DEPLOYER.map((d, i) =>
          tile(W - COL, TOP + i * ROW, d.label, d.ref, depNeeded[i], dep[i], () => setDep(dep.map((v, k) => (k === i ? !v : v))), `d${i}`),
        )}
        <rect
          x={0}
          y={GATE_Y}
          width={COL}
          height={40}
          rx={8}
          fill={market ? C.aqua : C.rose}
          fillOpacity={0.15}
          stroke={market ? C.aqua : C.rose}
          strokeWidth={2}
        />
        <text className="viz-word" x={COL / 2} y={GATE_Y + 25} textAnchor="middle" fill={market ? C.aqua : C.rose}>
          {market ? (highRisk ? 'CE mark: may enter EU market' : 'may enter EU market') : 'cannot enter EU market'}
        </text>
        <rect
          x={W - COL}
          y={GATE_Y}
          width={COL}
          height={40}
          rx={8}
          fill={inUse ? C.aqua : C.faint}
          fillOpacity={0.15}
          stroke={inUse ? C.aqua : C.faint}
          strokeWidth={2}
        />
        <text className="viz-word" x={W - COL / 2} y={GATE_Y + 25} textAnchor="middle" fill={inUse ? C.aqua : C.muted}>
          {!market ? 'nothing to deploy yet' : inUse ? 'lawful use' : 'use not yet compliant'}
        </text>
        <line
          x1={COL + 2}
          x2={W - COL - 2}
          y1={GATE_Y + 20}
          y2={GATE_Y + 20}
          stroke={market ? C.aqua : C.faint}
          strokeWidth={2}
          strokeDasharray="4 4"
        />
      </svg>
    </Figure>
  )
}
