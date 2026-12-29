import { useState } from 'react'
import { Divider, Figure, Readout, Segmented } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { Flame, Label } from './parts'

const TOOLS = {
  none: { label: 'nothing', heat: false, oxygen: false, wet: 'no', text: 'All three sides are there, so the fire keeps burning.' },
  gas: {
    label: 'inert gas',
    heat: false,
    oxygen: true,
    wet: 'no',
    text: 'Gas pushes the oxygen out. The room stays dry, but it must stay closed and hot parts can light up again.',
  },
  mist: {
    label: 'water mist',
    heat: true,
    oxygen: true,
    wet: 'a little',
    text: 'Tiny drops turn to steam. That takes away heat, and the steam pushes oxygen away from the flame.',
  },
  sprinkler: {
    label: 'sprinklers',
    heat: true,
    oxygen: false,
    wet: 'very',
    text: 'Heavy drops soak and cool whatever burns. Servers below get wet, but the building survives.',
  },
} as const

type Tool = keyof typeof TOOLS

const OPTIONS = (Object.keys(TOOLS) as Tool[]).map((value) => ({ value, label: TOOLS[value].label }))

export function FireToolsViz() {
  const [tool, setTool] = useState<Tool>('none')
  const { heat, oxygen, wet, text } = TOOLS[tool]
  const side = (removed: boolean, color: string) => ({
    stroke: removed ? C.faint : color,
    strokeWidth: removed ? 3 : 10,
    strokeDasharray: removed ? '6 8' : undefined,
    strokeLinecap: 'round' as const,
  })

  return (
    <Figure
      caption="A fire needs heat, oxygen and something to burn. A dashed side is one that the tool takes away."
      controls={
        <>
          <Segmented options={OPTIONS} value={tool} onChange={setTool} />
          <p style={{ margin: 0 }}>{text}</p>
          <Divider />
          <Readout label="takes away heat" value={heat ? 'yes' : 'no'} color={C.rose} />
          <Readout label="takes away oxygen" value={oxygen ? 'yes' : 'no'} color={C.blue} />
          <Readout label="makes the room wet" value={wet} />
        </>
      }
    >
      <svg viewBox="0 0 360 236" role="img" aria-label={text}>
        <line x1={170} y1={26} x2={90} y2={180} {...side(heat, C.rose)} />
        <line x1={190} y1={26} x2={270} y2={180} {...side(oxygen, C.blue)} />
        <line x1={104} y1={196} x2={256} y2={196} {...side(false, C.amber)} />
        <Label x={112} y={96} anchor="end">
          heat
        </Label>
        <Label x={248} y={96} anchor="start">
          oxygen
        </Label>
        <Label x={180} y={222}>
          something to burn
        </Label>
        {tool === 'none' ? (
          <Flame x={178} y={172} size={78} />
        ) : (
          <>
            <path d="M172 170Q160 150 174 134T170 100" fill="none" stroke={C.muted} strokeWidth={8} opacity={0.3} strokeLinecap="round" />
            <path d="M190 170Q202 154 190 140T194 112" fill="none" stroke={C.muted} strokeWidth={6} opacity={0.25} strokeLinecap="round" />
            <Label x={180} y={186}>
              out
            </Label>
          </>
        )}
      </svg>
    </Figure>
  )
}
