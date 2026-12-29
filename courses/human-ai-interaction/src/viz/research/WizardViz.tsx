import { C } from '@core/viz/Plane'
import { Stepper } from '@core/viz/Stepper'
import { Agent, Link, Text } from '@core/viz/drawing'
import { Person } from '../parts'

const STEPS = [
  { title: 'The participant asks', text: 'They type "move my dentist to Friday". They believe that they talk to a computer.' },
  { title: 'The message goes to the wizard', text: 'In another room a researcher reads it. This person is called the wizard.' },
  {
    title: 'The wizard follows rules',
    text: 'They may only do what the future system could do. They pick an answer from a fixed list where possible.',
  },
  { title: 'The answer comes back', text: 'The participant sees a normal answer on the screen, with a delay that fits a computer.' },
  {
    title: 'You learn',
    text: 'You now have real sentences of real people. Build the system for these. Tell the participant the truth at the end.',
  },
] as const

export function WizardViz() {
  return (
    <Stepper steps={STEPS} caption="A Wizard of Oz study. The participant sees only the left side of the curtain.">
      {(step) => (
        <svg viewBox="0 0 360 200" role="img" aria-label={STEPS[step].text}>
          <Person x={48} y={96} size={20} />
          <Text x={48} y={138} color={C.ink}>
            participant
          </Text>
          <Agent x={150} y={96} size={20} />
          <Text x={150} y={138} color={C.ink}>
            screen
          </Text>
          <line x1={218} x2={218} y1={18} y2={176} stroke={C.muted} strokeWidth={3} strokeDasharray="2 7" strokeLinecap="round" />
          <Text x={218} y={194}>
            curtain
          </Text>
          <Person x={306} y={96} size={20} color={C.orange} faded={step === 0} />
          <Text x={306} y={138} color={C.ink}>
            wizard
          </Text>
          {step === 0 && <Link from={[76, 90]} to={[122, 90]} color={C.violet} />}
          {step === 1 && <Link from={[178, 90]} to={[278, 90]} color={C.violet} />}
          {step === 2 && (
            <Text x={306} y={52} color={C.orange} bold>
              rule 4
            </Text>
          )}
          {step === 3 && (
            <>
              <Link from={[278, 90]} to={[178, 90]} color={C.orange} />
              <Link from={[122, 90]} to={[76, 90]} color={C.orange} />
            </>
          )}
          {step === 4 && (
            <Text x={100} y={44} color={C.aqua} bold>
              "move my dentist"
            </Text>
          )}
        </svg>
      )}
    </Stepper>
  )
}
