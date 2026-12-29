import { useState } from 'react'
import { borda, pairwiseWinner, plurality, prefer, winners, type Bloc, type Scores } from '../../lib/decisions'
import { ControlLabel, Divider, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Agent, Text } from '@core/viz/drawing'

const PRESETS = {
  split: [
    { size: 4, ranking: ['A', 'B', 'C'] },
    { size: 3, ranking: ['C', 'B', 'A'] },
    { size: 2, ranking: ['B', 'C', 'A'] },
  ],
  circle: [
    { size: 3, ranking: ['A', 'B', 'C'] },
    { size: 3, ranking: ['B', 'C', 'A'] },
    { size: 3, ranking: ['C', 'A', 'B'] },
  ],
} satisfies Record<string, Bloc[]>

type Preset = keyof typeof PRESETS

const COLORS: Record<string, string> = { A: C.blue, B: C.aqua, C: C.orange }
const COLUMN = 116

const show = (scores: Scores) => {
  const best = winners(scores)
  return best.length > 1 ? `tie of ${best.join(' and ')}` : `${best[0]} wins`
}

export function VotingViz() {
  const [preset, setPreset] = useState<Preset>('split')
  const [blocs, setBlocs] = useState<Bloc[]>(PRESETS.split)
  const champion = pairwiseWinner(blocs)
  const load = (id: Preset) => {
    setPreset(id)
    setBlocs(PRESETS[id])
  }
  const resize = (index: number, size: number) => setBlocs(blocs.map((bloc, i) => (i === index ? { ...bloc, size } : bloc)))

  return (
    <Figure
      caption="Three groups of agents rank three answers, best on top. The three rules read the same rankings and can name different winners. The groups are invented."
      controls={
        <>
          <Segmented
            options={[
              { value: 'split', label: 'Split vote' },
              { value: 'circle', label: 'Circle' },
            ]}
            value={preset}
            onChange={load}
          />
          <ControlLabel>Agents in each group</ControlLabel>
          {blocs.map((bloc, i) => (
            <Slider
              key={i}
              label={`group ${i + 1}`}
              value={bloc.size}
              onChange={(size) => resize(i, size)}
              min={1}
              max={7}
              step={1}
              digits={0}
            />
          ))}
          <Divider />
          <Readout label="most first places" value={show(plurality(blocs))} />
          <Readout label="points per place" value={show(borda(blocs))} />
          <Readout label="beats every other" value={champion ? `${champion} wins` : 'nobody'} />
        </>
      }
    >
      <svg viewBox="0 0 360 292" role="img" aria-label="Rankings of the three groups and the three duels">
        {blocs.map((bloc, i) => {
          const left = i * (COLUMN + 6)
          return (
            <g key={i}>
              {Array.from({ length: bloc.size }, (_, k) => (
                <Agent key={k} x={left + COLUMN / 2 + (k - (bloc.size - 1) / 2) * 15} y={20} size={6} color={C.muted} />
              ))}
              {bloc.ranking.map((option, place) => (
                <g key={option}>
                  <rect
                    x={left}
                    y={36 + place * 36}
                    width={COLUMN}
                    height={32}
                    rx={7}
                    fill={COLORS[option]}
                    opacity={0.42 - place * 0.12}
                  />
                  <Text x={left + COLUMN / 2} y={56 + place * 36} color={C.ink} bold>
                    {option}
                  </Text>
                </g>
              ))}
            </g>
          )
        })}
        <Text x={0} y={172} anchor="start">
          One against one
        </Text>
        {(
          [
            ['A', 'B'],
            ['B', 'C'],
            ['C', 'A'],
          ] as const
        ).map(([a, b], i) => {
          const [left, right] = [prefer(blocs, a, b), prefer(blocs, b, a)]
          const split = (left / (left + right)) * 288
          const y = 184 + i * 36
          return (
            <g key={a}>
              <Text x={12} y={y + 19} color={COLORS[a]} bold>
                {a}
              </Text>
              <rect x={36} y={y} width={split} height={28} fill={COLORS[a]} opacity={left > right ? 0.45 : 0.15} />
              <rect x={36 + split} y={y} width={288 - split} height={28} fill={COLORS[b]} opacity={right > left ? 0.45 : 0.15} />
              <Text x={46} y={y + 19} anchor="start" color={C.ink} bold={left > right}>
                {left}
              </Text>
              <Text x={314} y={y + 19} anchor="end" color={C.ink} bold={right > left}>
                {right}
              </Text>
              <Text x={348} y={y + 19} color={COLORS[b]} bold>
                {b}
              </Text>
            </g>
          )
        })}
      </svg>
    </Figure>
  )
}
