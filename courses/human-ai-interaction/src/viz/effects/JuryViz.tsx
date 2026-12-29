import { useState } from 'react'
import { Choices } from '@core/viz/Choices'
import { range } from '@core/lib/math'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { COMMENTS, JURY, verdict } from '../../lib/effects'
import { Person } from '../parts'

export function JuryViz() {
  const [comment, setComment] = useState(0)
  const [seats, setSeats] = useState(2)
  const { votes, remove } = verdict(comment, seats)
  return (
    <Figure
      caption="Invented numbers for the idea of jury learning by Gordon et al. (2022). A model predicts how people from two groups would vote. A comment is removed with more than 6 of 12 votes."
      controls={
        <>
          <Choices
            options={COMMENTS.map(({ text }, i) => ({ value: String(i), label: text }))}
            value={String(comment)}
            onChange={(value) => setComment(Number(value))}
          />
          <Slider
            label="seats for the targeted group"
            value={seats}
            onChange={setSeats}
            min={0}
            max={JURY}
            step={1}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout label="expected votes to remove" value={votes.toFixed(1)} />
          <Readout label="decision" value={remove ? 'remove' : 'keep'} color={remove ? C.rose : C.aqua} />
        </>
      }
    >
      <svg
        viewBox="0 0 340 220"
        role="img"
        aria-label={`${seats} of 12 jurors belong to the targeted group. The decision is to ${remove ? 'remove' : 'keep'} the comment.`}
      >
        {range(JURY).map((i) => (
          <Person key={i} x={38 + (i % 6) * 53} y={42 + Math.floor(i / 6) * 66} color={i < seats ? C.orange : C.violet} size={17} />
        ))}
        <rect x={12} y={170} width={316} height={16} rx={8} fill={C.faint} opacity={0.6} />
        <rect x={12} y={170} width={(316 * votes) / JURY} height={16} rx={8} fill={remove ? C.rose : C.aqua} />
        <line x1={170} x2={170} y1={164} y2={192} stroke={C.ink} strokeWidth={2} />
        <text className="viz-text" x={170} y={210} textAnchor="middle" fill={C.muted}>
          half of the votes
        </text>
      </svg>
    </Figure>
  )
}
