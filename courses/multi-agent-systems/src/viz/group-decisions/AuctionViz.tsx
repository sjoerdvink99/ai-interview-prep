import { useState } from 'react'
import { profit, type PriceRule } from '../../lib/decisions'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C, Dot, Label, Path, Plane, Segment } from '@core/viz/Plane'

const VALUE = 60
const BIDS = range(101)

export function AuctionViz() {
  const [rule, setRule] = useState<PriceRule>('second price')
  const [bid, setBid] = useState(60)
  const [rival, setRival] = useState(40)
  const result = profit(rule, VALUE, bid, rival)
  const won = bid > rival

  return (
    <Figure
      caption="The job is worth 60 to you. The line shows what you gain for every possible bid, given the best rival bid. You do not know the rival bid when you choose yours."
      controls={
        <>
          <Segmented options={['second price', 'first price']} value={rule} onChange={setRule} />
          <Slider label="your bid" value={bid} onChange={setBid} min={0} max={100} step={5} digits={0} color={C.blue} />
          <Slider label="best rival bid" value={rival} onChange={setRival} min={0} max={95} step={5} digits={0} color={C.orange} />
          <Divider />
          <Readout label="you" value={won ? 'win' : 'lose'} color={won ? C.aqua : C.muted} />
          <Readout label="you pay" value={won ? (rule === 'first price' ? bid : rival) : 0} color={C.amber} />
          <Readout label="you gain" value={result} color={result < 0 ? C.rose : C.aqua} />
        </>
      }
    >
      <Plane x={[-4, 104]} y={[-52, 72]} width={360} height={260} grid={false} axes={false}>
        <Segment from={[0, 0]} to={[100, 0]} color={C.muted} dashed={false} />
        <Segment from={[VALUE, -40]} to={[VALUE, 62]} color={C.blue} />
        <Segment from={[rival, -40]} to={[rival, 62]} color={C.orange} />
        <Path points={BIDS.filter((b) => b <= rival).map((b) => [b, 0])} color={C.ink} />
        <Path points={BIDS.filter((b) => b > rival).map((b) => [b, profit(rule, VALUE, b, rival)])} color={C.ink} />
        <Dot at={[bid, result]} color={result < 0 ? C.rose : C.aqua} r={7} />
        <Label at={[VALUE, 65]} color={C.blue} plain>
          your value
        </Label>
        <Label at={[rival, -47]} color={C.orange} plain>
          rival bid
        </Label>
        <Label at={[0, 5]} anchor="start" color={C.muted} plain>
          no gain
        </Label>
      </Plane>
    </Figure>
  )
}
