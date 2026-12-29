import { useState } from 'react'
import { gpuHour } from '../../lib/resources'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const PARTS = [
  { id: 'hardware', label: 'machines', color: C.violet },
  { id: 'building', label: 'building', color: C.muted },
  { id: 'interest', label: 'interest', color: C.blue },
  { id: 'operations', label: 'staff, care', color: C.orange },
  { id: 'electricity', label: 'electricity', color: C.amber },
] as const

const TOP = 28
const FLOOR = 250
const BAR = 82

export function GpuHourViz() {
  const [capital, setCapital] = useState(100)
  const [years, setYears] = useState(5)
  const [rate, setRate] = useState(8)
  const [price, setPrice] = useState(0.08)
  const [busy, setBusy] = useState(80)

  const cost = (share: number) => gpuHour({ capital: capital * 1000, years, rate: rate / 100, price, busy: share })
  const bars = [
    { title: 'always busy', x: 10, ...cost(1) },
    { title: `busy ${busy}%`, x: 112, ...cost(busy / 100) },
  ]
  const { parts, total } = bars[1]
  const scale = (FLOOR - TOP) / Math.max(...bars.map((b) => b.total))
  const labels = PARTS.reduce<{ sum: number; y: number }[]>((out, part) => {
    const last = out.at(-1) ?? { sum: 0, y: FLOOR + 16 }
    const middle = FLOOR - (last.sum + parts[part.id] / 2) * scale
    return [...out, { sum: last.sum + parts[part.id], y: Math.min(middle, last.y - 17) }]
  }, [])

  return (
    <Figure
      caption="The cost of one useful hour of one GPU. Idle hours make every useful hour more expensive."
      controls={
        <>
          <Slider
            label="price per GPU ($1,000)"
            value={capital}
            onChange={setCapital}
            min={20}
            max={200}
            step={5}
            digits={0}
            color={C.violet}
          />
          <Slider label="years in use" value={years} onChange={setYears} min={2} max={8} step={1} digits={0} color={C.violet} />
          <Slider label="yearly interest (%)" value={rate} onChange={setRate} min={0} max={15} step={1} digits={0} color={C.blue} />
          <Slider
            label="electricity ($ per kWh)"
            value={price}
            onChange={setPrice}
            min={0.02}
            max={0.3}
            step={0.01}
            digits={2}
            color={C.amber}
          />
          <Slider label="time the GPU is busy (%)" value={busy} onChange={setBusy} min={20} max={100} step={1} digits={0} />
          <Divider />
          <Readout label="cost, always busy" value={`$${bars[0].total.toFixed(2)}`} />
          <Readout label={`cost, busy ${busy}%`} value={`$${total.toFixed(2)}`} />
          <Readout label="share of electricity" value={`${((100 * parts.electricity) / total).toFixed(1)}%`} color={C.amber} />
        </>
      }
    >
      <svg viewBox="0 0 360 278" role="img" aria-label={`One useful GPU-hour costs ${total.toFixed(2)} dollars`}>
        {bars.map((bar) => {
          const heights = PARTS.map((part) => bar.parts[part.id] * scale)
          return (
            <g key={bar.x}>
              {PARTS.map((part, i) => {
                const below = heights.slice(0, i).reduce((sum, h) => sum + h, 0)
                return <rect key={part.id} x={bar.x} y={FLOOR - below - heights[i]} width={BAR} height={heights[i]} fill={part.color} />
              })}
              <text className="viz-text" x={bar.x + BAR / 2} y={FLOOR - bar.total * scale - 8} textAnchor="middle" fontWeight={700}>
                ${bar.total.toFixed(2)}
              </text>
              <text className="viz-text" x={bar.x + BAR / 2} y={FLOOR + 18} textAnchor="middle">
                {bar.title}
              </text>
            </g>
          )
        })}
        {PARTS.map((part, i) => (
          <g key={part.id}>
            <rect x={206} y={labels[i].y - 5} width={10} height={10} rx={2} fill={part.color} />
            <text className="viz-text" x={222} y={labels[i].y + 4}>
              {part.label} ${parts[part.id].toFixed(2)}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  )
}
