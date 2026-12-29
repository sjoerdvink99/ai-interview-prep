import { useState } from 'react'
import { fmt, range } from '@core/lib/math'
import { Divider, Figure, Formula, Readout, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const M = 8

const pass = (miss: number, rho: number, m: number) => rho * miss + (1 - rho) * miss ** m

export function CollusionViz() {
  const [miss, setMiss] = useState(0.3)
  const [rho, setRho] = useState(0.5)
  const [m, setM] = useState(3)

  const curve = (r: number) => range(M).map((i) => [i + 1, pass(miss, r, i + 1)] as [number, number])

  return (
    <Figure
      caption="A harmful action needs approval from m reviewers, and each reviewer misses it with probability p. The dashed curve assumes the reviewers fail independently. The solid curve assumes that with probability ρ they share one blind spot, or coordinate, and all miss together. Adding reviewers drives the dashed curve to zero, but the solid one flattens at ρp: more copies of the same reviewer stop helping."
      controls={
        <>
          <Formula>{'P_{\\text{pass}} = \\rho\\, p + (1-\\rho)\\, p^{m}'}</Formula>
          <Slider label="\text{miss rate } p" value={miss} onChange={setMiss} min={0.05} max={0.8} step={0.01} digits={2} color={C.rose} />
          <Slider label="\text{correlation } \rho" value={rho} onChange={setRho} min={0} max={1} step={0.01} digits={2} color={C.violet} />
          <Slider label="\text{reviewers } m" value={m} onChange={setM} min={1} max={M} step={1} digits={0} color={C.aqua} />
          <Divider />
          <Readout label="p^{m}\ \text{(independent)}" value={fmt(miss ** m, 3)} color={C.muted} />
          <Readout label="P_{\text{pass}}" value={fmt(pass(miss, rho, m), 3)} color={C.rose} />
          <Readout label="\text{floor } \rho p" value={fmt(rho * miss, 3)} color={C.violet} />
        </>
      }
    >
      <Plane x={[0, M + 0.5]} y={[-0.08, 0.85]} width={440} height={280} grid={false} axes={false}>
        {range(M).map((i) => (
          <Label key={i} at={[i + 1, -0.08]} dy={-4} color={C.muted} plain>
            {String(i + 1)}
          </Label>
        ))}
        {[0, 0.2, 0.4, 0.6, 0.8].map((v) => (
          <g key={v}>
            <Segment from={[0.5, v]} to={[M + 0.5, v]} color="var(--grid)" width={1} dashed={false} />
            <Label at={[0, v]} dy={4} anchor="start" color={C.muted} plain>
              {v.toFixed(1)}
            </Label>
          </g>
        ))}
        <Segment from={[0.5, rho * miss]} to={[M + 0.5, rho * miss]} color={C.violet} />
        <Path points={curve(0)} color={C.muted} width={2} dashed />
        <Path points={curve(rho)} color={C.rose} width={3} />
        <Dot at={[m, pass(miss, rho, m)]} color={C.rose} r={7} />
        <Dot at={[m, miss ** m]} color={C.muted} r={4} />
        <Label at={[M + 0.4, -0.02]} anchor="end" color={C.muted} plain>
          reviewers m
        </Label>
      </Plane>
    </Figure>
  )
}
