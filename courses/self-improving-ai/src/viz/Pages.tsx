import type { Step } from '@core/viz/Stepper'
import { Stepper } from '@core/viz/Stepper'

export interface PageStep extends Step {
  label: string
  body: string
}

export function Pages({ steps, caption }: { steps: readonly PageStep[]; caption: string }) {
  return (
    <Stepper steps={steps} caption={caption}>
      {(step) => (
        <div className="page">
          <span>{steps[step].label}</span>
          <pre>{steps[step].body}</pre>
        </div>
      )}
    </Stepper>
  )
}
