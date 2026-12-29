import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Agent, Link, Text } from '@core/viz/drawing'
import { Person } from '../parts'

const STEPS = [
  { title: 'Goal', text: 'You want the photo to look warmer. This lives in your head. The computer knows nothing about it.' },
  { title: 'Intention', text: 'You decide what to do about it. You will make the colors a bit more orange.' },
  {
    title: 'Plan the actions',
    text: 'You translate the intention into the language of the program. Which menu? Which slider? What does "white balance" mean?',
  },
  { title: 'Execute', text: 'You drag the slider. You have crossed the gulf of execution.' },
  { title: 'Perceive', text: 'The program shows a result. You look at the photo.' },
  { title: 'Interpret', text: 'You work out what you see. Is this the new version? Did the skin change too?' },
  {
    title: 'Evaluate',
    text: 'You compare the result with your goal. It is too orange, so you start again. You have crossed the gulf of evaluation.',
  },
] as const

const POINTS = [
  [60, 52],
  [112, 40],
  [180, 30],
  [250, 40],
  [250, 160],
  [180, 170],
  [112, 160],
] as const

export function GulfViz() {
  return (
    <Stepper
      steps={STEPS}
      caption="Norman's seven stages of action. The upper path crosses the gulf of execution and the lower path crosses the gulf of evaluation."
    >
      {(step) => (
        <svg viewBox="0 0 360 206" role="img" aria-label={STEPS[step].text}>
          <Person x={36} y={104} size={18} />
          <Agent x={322} y={104} size={18} />
          <Text x={36} y={140} color={C.ink}>
            you
          </Text>
          <Text x={322} y={140} color={C.ink}>
            system
          </Text>
          <Text x={180} y={76} color={C.orange} bold>
            gulf of execution
          </Text>
          <Text x={180} y={134} color={C.blue} bold>
            gulf of evaluation
          </Text>
          <Link from={[266, 50]} to={[306, 78]} color={step >= 3 ? C.orange : C.faint} />
          <Link from={[306, 128]} to={[266, 152]} color={step >= 4 ? C.blue : C.faint} />
          {POINTS.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={i === step ? 14 : 10} fill={i < 4 ? C.orange : C.blue} opacity={i <= step ? 1 : 0.25} />
              <Text x={x} y={y + 4} color="var(--surface)" bold>
                {i + 1}
              </Text>
            </g>
          ))}
        </svg>
      )}
    </Stepper>
  )
}
