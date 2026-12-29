import { useState } from 'react'
import { ALL_IN_PER_GW, fmtAbout, readAnnouncement } from '../../lib/building'
import { fmtEnergy, fmtPower, HOME_KWH_PER_YEAR } from '../../lib/facility'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

function Box({
  x,
  y,
  w,
  name,
  value,
  color,
  stated,
}: {
  x: number
  y: number
  w: number
  name: string
  value: string
  color: string
  stated?: boolean
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={48}
        rx={6}
        fill={`color-mix(in srgb, ${color} ${stated ? 30 : 9}%, var(--surface))`}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={stated ? undefined : '5 4'}
      />
      <text className="viz-text" x={x + w / 2} y={y + 18} textAnchor="middle">
        {name}
      </text>
      <text className="viz-word" x={x + w / 2} y={y + 38} textAnchor="middle" fill={C.ink}>
        {value}
      </text>
    </g>
  )
}

export function DecodeViz() {
  const [means, setMeans] = useState<'site' | 'computers'>('site')
  const [pue, setPue] = useState(1.15)
  const [load, setLoad] = useState(80)
  const r = readAnnouncement({ gigawatts: 1, means, pue, load: load / 100 })
  const line = { fill: 'none', stroke: C.muted, strokeWidth: 1.5 }

  return (
    <Figure
      caption="Solid boxes come from a source. Dashed boxes are our own estimate and move with the sliders. The liters come from the water company, not from Meta."
      controls={
        <>
          <ControlLabel>The 1 GW means</ControlLabel>
          <Segmented
            options={[
              { value: 'site', label: 'whole site' },
              { value: 'computers', label: 'computers only' },
            ]}
            value={means}
            onChange={setMeans}
          />
          <Slider label="PUE (your guess)" value={pue} onChange={setPue} min={1.05} max={1.5} step={0.05} digits={2} color={C.blue} />
          <Slider
            label="how busy (% of full power)"
            value={load}
            onChange={setLoad}
            min={40}
            max={100}
            step={5}
            digits={0}
            color={C.amber}
          />
          <Divider />
          <Readout label="US homes" value={fmtAbout(r.kWh / HOME_KWH_PER_YEAR)} color={C.amber} />
          <Readout label="water per kWh of computing" value={`${r.wue.toFixed(2)} L`} color={C.blue} />
        </>
      }
    >
      <svg
        viewBox="0 0 360 300"
        role="img"
        aria-label={`One gigawatt is about ${fmtAbout(r.gpus)} GPUs and ${fmtEnergy(r.kWh * 1000)} a year`}
      >
        <path d="M130 56V70H90V84M130 70H270V84M90 132V160M270 132V160M270 208V236" {...line} />
        <Box x={60} y={8} w={140} name="announced" value="1 GW" color={C.amber} stated />
        <Box x={10} y={84} w={160} name="for the computers" value={fmtPower(r.itKW)} color={C.violet} />
        <Box x={190} y={84} w={160} name="for the whole site" value={fmtPower(r.siteKW)} color={C.amber} />
        <Box x={10} y={160} w={160} name="AI chips" value={fmtAbout(r.gpus)} color={C.violet} />
        <Box x={190} y={160} w={160} name="energy a year" value={fmtEnergy(r.kWh * 1000)} color={C.amber} />
        <Box x={190} y={236} w={160} name="like this many homes" value={fmtAbout(r.kWh / HOME_KWH_PER_YEAR)} color={C.amber} />
        <Box x={10} y={236} w={160} name="water a year" value={`${Math.round(r.liters / 1e6)} million L`} color={C.blue} stated />
        <text className="viz-text" x={212} y={28}>
          all-in cost guess
        </text>
        <text className="viz-text" x={212} y={46}>
          ${Math.round((ALL_IN_PER_GW[0] / 1e9) * (r.itKW / 1e6))} to {Math.round((ALL_IN_PER_GW[1] / 1e9) * (r.itKW / 1e6))} billion
        </text>
      </svg>
    </Figure>
  )
}
