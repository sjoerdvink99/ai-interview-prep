import { useState } from 'react'
import { Figure, Readout } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { SKILLS, stepsFromScratch, stepsWithLibrary } from '../../lib/memory'

export function SkillsViz() {
  const [known, setKnown] = useState<ReadonlySet<string>>(new Set())
  const toggle = (id: string) => {
    const next = new Set(known)
    if (!next.delete(id)) next.add(id)
    setKnown(next)
  }
  return (
    <Figure
      caption="Six invented Minecraft skills. Each one needs skills above it. A stored skill counts as one step, because the agent only has to call it."
      controls={
        <>
          <p className="note">Click a skill to store it in the library or to remove it.</p>
          <Readout label="stored skills" value={known.size} />
          <Readout label="smelt iron, from scratch" value={stepsFromScratch('iron')} color={C.rose} />
          <Readout label="smelt iron, with library" value={stepsWithLibrary('iron', known)} color={C.aqua} />
        </>
      }
    >
      <div className="choices">
        {SKILLS.map(({ id, name }) => (
          <button key={id} className="row-button" aria-pressed={known.has(id)} onClick={() => toggle(id)}>
            <span>{name}</span>
            <span>{known.has(id) ? 'stored' : ''}</span>
            <span>{stepsWithLibrary(id, known)} steps</span>
          </button>
        ))}
      </div>
    </Figure>
  )
}
