import { useState } from 'react'
import { fmt, linspace } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider, Toggle } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const X: [number, number] = [-0.45, 4.15]
const Y: [number, number] = [-0.12, 1.06]
const GRID = linspace(0, 4, 161)

const geometric = (p: number, n: number) => 1 - (1 - p) ** n
const powerLaw = (a: number, b: number, n: number) => Math.exp(-a * n ** -b)
const nForGeometric = (p: number, s: number) => Math.log(1 - s) / Math.log(1 - p)
const nForPower = (a: number, b: number, s: number) => (a / -Math.log(s)) ** (1 / b)

const fmtN = (n: number) => (n < 1 ? '1' : n > 1e7 ? '> 10 million' : n >= 1e4 ? `${fmt(n / 1000, 0)}k` : fmt(n, 0))

export function BestOfNViz() {
  const [logP, setLogP] = useState(-2.5)
  const [logN, setLogN] = useState(2)
  const [showPower, setShowPower] = useState(true)
  const [a, setA] = useState(4)
  const [b, setB] = useState(0.4)

  const p = 10 ** logP
  const n = 10 ** logN
  const geo = geometric(p, n)
  const pow = powerLaw(a, b, n)

  return (
    <Figure
      caption="Attack success rate (ASR) against the number of attempts N, on a log scale. Rose: every attempt is an independent coin flip with the same small chance p, so ASR = 1 − (1 − p)^N and success becomes near-certain soon after N passes 1/p. Violet: the shape Hughes et al. (2024) reported for best-of-N jailbreaking, where −log ASR falls as a power law in N; it rises earlier but saturates more slowly, because some requests are much harder to break than others. Parameter values are illustrative, not fitted to any model."
      controls={
        <>
          <Formula>{'\\text{ASR}(N) = 1 - (1-p)^N'}</Formula>
          <Slider
            label="\log_{10} p\ \text{(per attempt)}"
            value={logP}
            onChange={setLogP}
            min={-4}
            max={-0.5}
            step={0.05}
            digits={2}
            color={C.rose}
          />
          <Slider
            label="\log_{10} N\ \text{(attempts)}"
            value={logN}
            onChange={setLogN}
            min={0}
            max={4}
            step={0.05}
            digits={2}
            color={C.ink}
          />
          <Divider />
          <Toggle label="show power-law fit" checked={showPower} onChange={setShowPower} />
          {showPower && (
            <>
              <Formula>{'-\\log \\text{ASR}(N) = a\\,N^{-b}'}</Formula>
              <Slider label="a" value={a} onChange={setA} min={1} max={8} step={0.1} digits={1} color={C.violet} />
              <Slider label="b" value={b} onChange={setB} min={0.1} max={0.8} step={0.01} digits={2} color={C.violet} />
            </>
          )}
          <Divider />
          <Readout label="p" value={p < 0.01 ? `1 in ${fmt(1 / p, 0)}` : `${fmt(p * 100, 1)}%`} />
          <Readout label="N" value={fmtN(n)} />
          <Readout label="\text{ASR at } N \text{ (coin flips)}" value={`${fmt(geo * 100, 1)}%`} color={C.rose} />
          <Readout label="N \text{ for 50\% / 90\%}" value={`${fmtN(nForGeometric(p, 0.5))} / ${fmtN(nForGeometric(p, 0.9))}`} />
          {showPower && (
            <>
              <Readout label="\text{ASR at } N \text{ (power law)}" value={`${fmt(pow * 100, 1)}%`} color={C.violet} />
              <Readout label="N \text{ for 50\% / 90\%}" value={`${fmtN(nForPower(a, b, 0.5))} / ${fmtN(nForPower(a, b, 0.9))}`} />
            </>
          )}
        </>
      }
    >
      <Plane x={X} y={Y} width={460} height={320} grid={false}>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <Segment from={[0, v]} to={[4, v]} color={C.faint} width={1} />
            <Label at={[0, v]} dy={4} anchor="end" color={C.muted} plain>
              {`${v * 100}% `}
            </Label>
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((k) => (
          <Label key={k} at={[k, 0]} dy={18} color={C.muted} plain>
            {['1', '10', '100', '1k', '10k'][k]}
          </Label>
        ))}
        <Label at={[2, 0]} dy={34} color={C.muted} plain>
          attempts N
        </Label>
        <Segment from={[logN, 0]} to={[logN, 1]} color={C.muted} width={1.2} />
        <Path points={GRID.map((x) => [x, geometric(p, 10 ** x)])} color={C.rose} width={3} />
        {showPower && <Path points={GRID.map((x) => [x, powerLaw(a, b, 10 ** x)])} color={C.violet} width={3} />}
        <Dot at={[logN, geo]} color={C.rose} r={6} />
        {showPower && <Dot at={[logN, pow]} color={C.violet} r={6} />}
        {-logP <= 4 && (
          <Label at={[-logP, 0.63]} dy={-10} anchor="end" color={C.rose} plain>
            {'N = 1/p '}
          </Label>
        )}
        {-logP <= 4 && <Dot at={[-logP, 1 - Math.exp(-1)]} color={C.rose} r={3} />}
      </Plane>
    </Figure>
  )
}
