import { useState } from 'react'
import { Figure, Readout, Toggle } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { CONTROLS, INCIDENTS, slipsThrough, type Control } from '../../lib/takeoff'

export function ControlsViz() {
  const [active, setActive] = useState<ReadonlySet<Control>>(new Set())
  const slipping = slipsThrough(active)
  const toggle = (control: Control, on: boolean) => {
    const next = new Set(active)
    if (on) next.add(control)
    else next.delete(control)
    setActive(next)
  }
  return (
    <Figure
      caption="Four problems from the papers in this course. Which control catches which problem is our own simplification."
      controls={
        <>
          {(Object.keys(CONTROLS) as Control[]).map((control) => (
            <Toggle key={control} label={CONTROLS[control]} checked={active.has(control)} onChange={(on) => toggle(control, on)} />
          ))}
          <Readout label="slips through" value={`${slipping.length} of ${INCIDENTS.length}`} color={slipping.length ? C.rose : C.aqua} />
        </>
      }
    >
      <table className="score-table">
        <tbody>
          {INCIDENTS.map((incident) => {
            const missed = slipping.includes(incident)
            return (
              <tr key={incident.name}>
                <td style={{ textAlign: 'left' }}>{incident.name}</td>
                <td style={{ color: missed ? C.rose : C.aqua, fontWeight: 600 }}>{missed ? 'slips through' : 'caught'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Figure>
  )
}
