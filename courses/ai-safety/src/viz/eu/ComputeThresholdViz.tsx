import { useState } from 'react'
import { fmt } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane } from '@core/viz/Plane'

const X: [number, number] = [9, 13]
const Y: [number, number] = [11, 14.5]
const LOG6 = Math.log10(6)

const EXAMPLES = [
  { name: 'GPT-3 (2020)', n: 175e9, d: 300e9 },
  { name: 'Llama 3 8B', n: 8e9, d: 15e12 },
  { name: 'Llama 3.1 70B', n: 70e9, d: 15e12 },
  { name: 'Llama 3.1 405B', n: 405e9, d: 15.6e12 },
]

const line = (logC: number) =>
  [X[0], X[1]].map((x) => [x, logC - LOG6 - x] as [number, number]).filter(([, y]) => y >= Y[0] - 2 && y <= Y[1] + 2)

const sci = (v: number) => {
  const e = Math.floor(Math.log10(v))
  return `${fmt(v / 10 ** e, 1)}×10^${e}`
}

export function ComputeThresholdViz() {
  const [logN, setLogN] = useState(11.5)
  const [logD, setLogD] = useState(13.2)

  const c = 6 * 10 ** logN * 10 ** logD
  const ratio = c / 1e25
  const status =
    c >= 1e26 ? 'EU systemic risk + SB 53 frontier' : c >= 1e25 ? 'EU systemic risk (presumed)' : 'EU general-purpose duties only'

  return (
    <Figure
      caption="Each point is a training run: parameters across, training tokens up, both on log scales. Training compute is about 6 × parameters × tokens, so lines of equal compute run diagonally. Above the amber line (10^25 FLOP) the EU AI Act presumes a general-purpose model has systemic risk; the dashed line at 10^26 FLOP is the compute level in California's SB 53 definition of a frontier model. Grey points are public models, with compute estimated from published sizes, so treat them as approximate."
      controls={
        <>
          <Formula>{'C \\approx 6\\,N\\,D'}</Formula>
          <Slider
            label="\log_{10} N\ \text{(parameters)}"
            value={logN}
            onChange={setLogN}
            min={X[0]}
            max={X[1]}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Slider
            label="\log_{10} D\ \text{(tokens)}"
            value={logD}
            onChange={setLogD}
            min={Y[0]}
            max={Y[1]}
            step={0.05}
            digits={2}
            color={C.blue}
          />
          <Divider />
          <Readout label="N" value={`${fmt(10 ** logN / 1e9, 0)}B`} />
          <Readout label="D" value={`${fmt(10 ** logD / 1e12, 1)}T`} />
          <Readout label="C\ \text{(FLOP)}" value={sci(c)} color={C.blue} />
          <Readout label="C / 10^{25}" value={`${fmt(ratio, 2)}×`} color={C.amber} />
          <Readout label="status" value={status} color={c >= 1e25 ? C.amber : C.ink} />
        </>
      }
    >
      <Plane x={X} y={Y} width={460} height={340} grid={false}>
        {[9, 10, 11, 12, 13].map((x) => (
          <Label key={x} at={[x, Y[0]]} dy={14} anchor={x === X[0] ? 'start' : x === X[1] ? 'end' : 'middle'} color={C.muted} plain>
            {['1B', '10B', '100B', '1T', '10T'][x - 9]}
          </Label>
        ))}
        {[12, 13, 14].map((y) => (
          <Label key={y} at={[X[0], y]} dy={4} anchor="start" color={C.muted} plain>
            {` ${['1T', '10T', '100T'][y - 12]} tok`}
          </Label>
        ))}
        <Path points={line(25)} color={C.amber} width={3} />
        <Path points={line(26)} color={C.amber} width={2} dashed />
        <Label at={[12.95, 25 - LOG6 - 12.95]} dy={-8} anchor="end" color={C.amber} plain>
          10²⁵ FLOP
        </Label>
        <Label at={[12.95, 26 - LOG6 - 12.95]} dy={-8} anchor="end" color={C.amber} plain>
          10²⁶
        </Label>
        {EXAMPLES.map((e) => (
          <Dot key={e.name} at={[Math.log10(e.n), Math.log10(e.d)]} color={C.muted} r={5} label={e.name} />
        ))}
        <Dot at={[logN, logD]} color={C.blue} r={8} />
      </Plane>
    </Figure>
  )
}
