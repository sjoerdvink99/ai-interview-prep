import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const HOURS_PER_MONTH = 730

export function CostViz() {
  const [price, setPrice] = useState(3)
  const [gpus, setGpus] = useState(4)
  const [throughput, setThroughput] = useState(5000)
  const [api, setApi] = useState(1)
  const [util, setUtil] = useState(0.5)

  const perHour = price * gpus
  const full = (perHour / (throughput * 3600)) * 1e6
  const cost = (u: number) => full / u
  const breakEven = full / api
  const yMax = Math.max(api, full) * 3
  const monthly = perHour * HOURS_PER_MONTH
  const curve = range(100).map((k) => [(k + 1) / 100, cost((k + 1) / 100)] as [number, number])
  const cheaper = cost(util) < api

  return (
    <Figure
      caption="The amber curve is what one self-hosted replica costs per million output tokens as a function of how busy you keep it. At full utilization it reaches its floor; idle GPUs still cost money, so the curve shoots up as utilization falls. The dashed line is an API price for a comparable model. Where they cross is the break-even utilization: below it, the API is cheaper."
      controls={
        <>
          <Formula>{'\\frac{\\$}{\\text{Mtok}} = \\frac{10^6 \\cdot g \\cdot c}{3600 \\cdot \\tau \\cdot u}'}</Formula>
          <Slider
            label="c\ \text{(\$ per GPU-hour)}"
            value={price}
            onChange={setPrice}
            min={0.5}
            max={8}
            step={0.1}
            digits={2}
            color={C.amber}
          />
          <Slider label="g\ \text{(GPUs per replica)}" value={gpus} onChange={setGpus} min={1} max={8} step={1} digits={0} />
          <Slider
            label="\tau\ \text{(tok/s at full load)}"
            value={throughput}
            onChange={setThroughput}
            min={500}
            max={20000}
            step={250}
            digits={0}
            color={C.blue}
          />
          <Slider
            label="\text{API price (\$/Mtok)}"
            value={api}
            onChange={setApi}
            min={0.1}
            max={10}
            step={0.05}
            digits={2}
            color={C.muted}
          />
          <Slider label="u\ \text{(utilization)}" value={util} onChange={setUtil} min={0.05} max={1} step={0.01} digits={2} />
          <Divider />
          <Readout label="\text{floor at } u = 1" value={`$${fmt(full)}`} color={C.amber} />
          <Readout label="\text{at your } u" value={`$${fmt(cost(util))}`} color={cheaper ? C.ink : C.rose} />
          <Readout label="\text{break-even } u" value={breakEven <= 1 ? `${Math.round(breakEven * 100)}%` : 'never'} />
          <Readout label="\text{fixed cost / month}" value={`$${Math.round(monthly).toLocaleString()}`} />
          <Readout label="\text{break-even volume}" value={`${fmt(monthly / api / 1000, 1)}B tok/mo`} />
        </>
      }
    >
      <Plane x={[0, 1]} y={[0, yMax]} width={460} height={320} grid={false}>
        {[0.25, 0.5, 0.75, 1].map((u) => (
          <Label key={u} at={[u, 0]} dy={14} anchor={u === 1 ? 'end' : 'middle'} color={C.muted} plain>
            {`${u * 100}%`}
          </Label>
        ))}
        <Label at={[0.01, yMax]} dy={16} anchor="start" color={C.muted} plain>
          ↑ $ per million tokens
        </Label>
        <Label at={[1, 0]} dy={-8} anchor="end" color={C.muted} plain>
          utilization →
        </Label>
        <Segment from={[0, api]} to={[1, api]} color={C.muted} />
        <Label at={[0.02, api]} dy={-6} anchor="start" color={C.muted} plain>
          {`API $${fmt(api)}`}
        </Label>
        <Path points={curve} color={C.amber} width={3} />
        {breakEven <= 1 && <Segment from={[breakEven, 0]} to={[breakEven, api]} color={C.ink} />}
        <Dot at={[util, Math.min(cost(util), yMax)]} color={cheaper ? C.ink : C.rose} r={7} />
      </Plane>
    </Figure>
  )
}
