import { useState } from 'react'
import { Bars } from '@core/viz/Bars'
import { Divider, Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'
import { teamAccuracy } from './simulate'

export function TeamViz() {
  const [person, setPerson] = useState(70)
  const [ai, setAi] = useState(80)
  const [acceptRight, setAcceptRight] = useState(60)
  const [acceptWrong, setAcceptWrong] = useState(50)
  const shares = { person: person / 100, ai: ai / 100 }
  const team = teamAccuracy({ ...shares, acceptRight: acceptRight / 100, acceptWrong: acceptWrong / 100 }) * 100
  const ideal = teamAccuracy({ ...shares, acceptRight: 1, acceptWrong: 0 }) * 100
  const best = Math.max(person, ai)
  return (
    <Figure
      caption="A person answers first, then sees the AI's answer and may switch to it. The numbers are invented. The figure assumes that the person and the AI make their mistakes independently."
      controls={
        <>
          <Slider label="Person alone" value={person} onChange={setPerson} min={0} max={100} step={5} digits={0} color={C.violet} />
          <Slider label="AI alone" value={ai} onChange={setAi} min={0} max={100} step={5} digits={0} color={C.blue} />
          <Slider
            label="Switches when AI is right"
            value={acceptRight}
            onChange={setAcceptRight}
            min={0}
            max={100}
            step={5}
            digits={0}
            color={C.aqua}
          />
          <Slider
            label="Switches when AI is wrong"
            value={acceptWrong}
            onChange={setAcceptWrong}
            min={0}
            max={100}
            step={5}
            digits={0}
            color={C.orange}
          />
          <Divider />
          <Readout
            label="Team minus best alone"
            value={`${team - best >= 0 ? '+' : ''}${(team - best).toFixed(1)} points`}
            color={team >= best ? C.aqua : C.orange}
          />
        </>
      }
    >
      <div className="figure-stack">
        <Bars
          title="Correct decisions (%)"
          values={[person, ai, team, ideal]}
          labels={['Person', 'AI', 'Team', 'Perfect reliance']}
          domain={[0, 100]}
          digits={1}
          height={280}
          color={(i) => [C.violet, C.blue, team >= best ? C.aqua : C.orange, C.faint][i]}
        />
      </div>
    </Figure>
  )
}
