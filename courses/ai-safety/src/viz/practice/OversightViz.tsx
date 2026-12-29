import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { ControlLabel, Divider, Figure, Formula, Readout, Segmented, Slider, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

type Mode = 'all' | 'triage'

const W = 460
const H = 360
const PLOT = { x: 44, y: 34, w: 400, h: 150 }
const BAR = { x: 10, y: 268, w: 440, h: 30 }
const FLOOR = 0.25
const BREAK = 100
const PLANTED = 0.02

const startDetection = (prevalence: number) => 0.55 + 0.4 * Math.sqrt(Math.min(1, prevalence / 0.1))

export function OversightViz() {
  const [error, setError] = useState(0.05)
  const [volume, setVolume] = useState(400)
  const [halfLife, setHalfLife] = useState(200)
  const [mode, setMode] = useState<Mode>('all')
  const [flagShare, setFlagShare] = useState(0.1)
  const [recall, setRecall] = useState(0.8)
  const [breaks, setBreaks] = useState(false)
  const [planted, setPlanted] = useState(false)

  const triage = mode === 'triage'
  const reviewed = Math.max(1, Math.round(triage ? flagShare * volume : volume))
  const routed = triage ? recall : 1
  const prevalence = Math.min(1, (triage ? (recall * error) / flagShare : error) + (planted ? PLANTED : 0))
  const start = startDetection(prevalence)
  const h = planted ? halfLife * 2 : halfLife
  const detect = (k: number) => FLOOR + (start - FLOOR) * 2 ** (-(breaks ? k % BREAK : k) / h)
  const avg = range(reviewed).reduce((a, k) => a + detect(k), 0) / reviewed

  const errors = 1000 * error
  const caught = errors * routed * avg
  const missed = errors * routed * (1 - avg)
  const unrouted = errors * (1 - routed)
  const passed = missed + unrouted

  const xMax = Math.max(reviewed, 100)
  const sx = (k: number) => PLOT.x + (k / xMax) * PLOT.w
  const sy = (p: number) => PLOT.y + PLOT.h - p * PLOT.h
  const step = Math.max(1, Math.floor(reviewed / 300))
  const pts = [...range(Math.ceil(reviewed / step)).map((i) => i * step), reviewed - 1]
  const curve = pts.map((k) => `${sx(k)},${sy(detect(k))}`).join(' ')
  const area = `${sx(0)},${sy(0)} ${curve} ${sx(reviewed - 1)},${sy(0)}`
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * xMax))
  const marks = planted ? range(Math.floor(reviewed * PLANTED)).map((i) => Math.round((i + 0.5) / PLANTED)) : []
  const bw = (v: number) => (errors > 0 ? (v / errors) * BAR.w : 0)

  return (
    <Figure
      caption="A reviewer checks an AI system's outputs during one shift. Top: the chance the reviewer catches an error at each point in the shift. It starts high and decays towards a floor as attention wanes (vigilance decrement), and it starts lower when errors are rare (the prevalence effect). Bottom: what happens to every 1,000 AI outputs' errors: caught, missed by the reviewer, or never shown to a reviewer because triage did not flag them. The shapes follow the human-factors findings in the text; the numbers are illustrative, not fitted to any study."
      controls={
        <>
          <Formula>{'P_{\\text{error out}} = e\\,\\big[(1-r) + r\\,(1-\\bar d)\\big]'}</Formula>
          <Slider
            label="e\ \text{(AI error rate)}"
            value={error}
            onChange={setError}
            min={0.005}
            max={0.2}
            step={0.005}
            digits={3}
            color={C.rose}
          />
          <Slider label="outputs per shift" value={volume} onChange={setVolume} min={50} max={2000} step={50} digits={0} color={C.blue} />
          <Slider
            label="attention half-life (items)"
            value={halfLife}
            onChange={setHalfLife}
            min={25}
            max={1000}
            step={25}
            digits={0}
            color={C.amber}
          />
          <Divider />
          <ControlLabel>What the reviewer sees</ControlLabel>
          <Segmented
            options={[
              { value: 'all', label: 'review every output' },
              { value: 'triage', label: 'review flagged only' },
            ]}
            value={mode}
            onChange={setMode}
          />
          {triage && (
            <>
              <Slider
                label="share flagged"
                value={flagShare}
                onChange={setFlagShare}
                min={0.02}
                max={0.5}
                step={0.01}
                digits={2}
                color={C.aqua}
              />
              <Slider
                label="r\ \text{(errors flagged)}"
                value={recall}
                onChange={setRecall}
                min={0.3}
                max={1}
                step={0.01}
                digits={2}
                color={C.aqua}
              />
            </>
          )}
          <Toggle label={`break every ${BREAK} items`} checked={breaks} onChange={setBreaks} />
          <Toggle label="planted test errors (2% of items)" checked={planted} onChange={setPlanted} />
          <Divider />
          <Readout label="items reviewed" value={reviewed.toLocaleString()} color={C.blue} />
          <Readout label="\bar d\ \text{(mean detection)}" value={`${Math.round(avg * 100)}%`} color={C.aqua} />
          <Readout label="errors caught" value={`${Math.round((caught / Math.max(errors, 1e-9)) * 100)}%`} color={C.aqua} />
          <Readout label="error rate after review" value={`${fmt((passed / 1000) * 100, 2)}%`} color={C.rose} />
          {planted && marks.length > 0 && (
            <Readout
              label="measured on planted errors"
              value={`${Math.round((marks.reduce((a, k) => a + detect(k), 0) / marks.length) * 100)}%`}
              color={C.amber}
            />
          )}
        </>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`}>
        <text className="viz-text" x={PLOT.x} y={PLOT.y - 14} fill={C.muted}>
          chance the reviewer catches an error, by position in the shift
        </text>
        <line x1={PLOT.x} x2={PLOT.x + PLOT.w} y1={sy(0)} y2={sy(0)} stroke={C.faint} />
        <line x1={PLOT.x} x2={PLOT.x} y1={sy(1)} y2={sy(0)} stroke={C.faint} />
        {[0, 0.5, 1].map((v) => (
          <text key={v} className="viz-text" x={PLOT.x - 6} y={sy(v) + 4} textAnchor="end" fill={C.muted}>
            {Math.round(v * 100)}%
          </text>
        ))}
        {ticks.map((t, i) => (
          <text
            key={i}
            className="viz-text"
            x={sx(t)}
            y={sy(0) + 16}
            textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}
            fill={C.muted}
          >
            {t.toLocaleString()}
          </text>
        ))}
        <text className="viz-text" x={PLOT.x + PLOT.w} y={sy(0) + 32} textAnchor="end" fill={C.muted}>
          items reviewed →
        </text>
        <line x1={PLOT.x} x2={PLOT.x + PLOT.w} y1={sy(FLOOR)} y2={sy(FLOOR)} stroke={C.rose} strokeDasharray="3 4" opacity={0.7} />
        <text className="viz-text" x={PLOT.x + PLOT.w} y={sy(FLOOR) - 5} textAnchor="end" fill={C.rose}>
          floor
        </text>
        <polygon points={area} fill={C.aqua} opacity={0.18} />
        <polyline points={curve} fill="none" stroke={C.aqua} strokeWidth={3} />
        <line x1={PLOT.x} x2={sx(reviewed - 1)} y1={sy(avg)} y2={sy(avg)} stroke={C.ink} strokeDasharray="6 4" />
        <text className="viz-text" x={PLOT.x + 6} y={sy(avg) - 6} fill={C.ink}>
          mean {Math.round(avg * 100)}%
        </text>
        {marks.map((k) => (
          <circle key={k} cx={sx(k)} cy={sy(detect(k))} r={3.5} fill={C.amber} />
        ))}
        <text className="viz-text" x={BAR.x} y={BAR.y - 26}>
          AI errors per 1,000 outputs: {fmt(errors, 0)}
        </text>
        <text className="viz-text" x={BAR.x} y={BAR.y - 10} fill={C.muted}>
          {fmt(errors - passed, 1)} caught · {fmt(passed, 1)} reach the world
        </text>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={4} fill={C.faint} opacity={0.4} />
        <rect x={BAR.x} y={BAR.y} width={bw(caught)} height={BAR.h} fill={C.aqua} opacity={0.85} />
        <rect x={BAR.x + bw(caught)} y={BAR.y} width={bw(missed)} height={BAR.h} fill={C.rose} opacity={0.85} />
        <rect x={BAR.x + bw(caught) + bw(missed)} y={BAR.y} width={bw(unrouted)} height={BAR.h} fill={C.rose} opacity={0.4} />
        {[
          { label: 'caught by reviewer', color: C.aqua, opacity: 0.85 },
          { label: 'missed by reviewer', color: C.rose, opacity: 0.85 },
          { label: 'never flagged', color: C.rose, opacity: 0.4 },
        ].map((l, i) => (
          <g key={l.label} transform={`translate(${BAR.x + i * 150}, ${BAR.y + BAR.h + 22})`}>
            <rect x={0} y={-10} width={12} height={12} rx={2} fill={l.color} opacity={l.opacity} />
            <text className="viz-text" x={18} y={0}>
              {l.label}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
