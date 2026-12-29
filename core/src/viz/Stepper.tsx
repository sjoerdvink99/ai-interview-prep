import { useState, type ReactNode } from 'react'

export interface Step {
  title: string
  text: string
}

interface StepperProps {
  steps: readonly Step[]
  caption: string
  children: (step: number) => ReactNode
}

export function Stepper({ steps, caption, children }: StepperProps) {
  const [step, setStep] = useState(0)
  return (
    <figure className="figure stepper">
      <div className="stepper-canvas">{children(step)}</div>
      <div className="stepper-text" aria-live="polite">
        <strong>
          {step + 1}. {steps[step].title}
        </strong>
        <p>{steps[step].text}</p>
      </div>
      <div className="stepper-controls">
        <button className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        <span>
          {step + 1} of {steps.length}
        </span>
        <button className="button primary" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>
          Next
        </button>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
