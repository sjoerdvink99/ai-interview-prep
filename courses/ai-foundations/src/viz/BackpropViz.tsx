import { useState } from 'react'
import { fmt, relu } from '@core/lib/math'
import { Figure, Readout, Slider } from '@core/viz/Figure'
import { C } from '@core/viz/Plane'

const INPUT = 2
const TARGET = 1
const RATE = 0.05
const STEPS = 9

const STORY = [
  'Forward 1. Multiply the input by the first weight: z = w₁ · x.',
  'Forward 2. Apply ReLU: h = max(0, z).',
  'Forward 3. Multiply by the second weight: ŷ = w₂ · h.',
  'Forward 4. Compare with the target: L = (ŷ − y)².',
  'Backward 1. How does L react to ŷ? The slope is 2(ŷ − y).',
  'Backward 2. ŷ = w₂ · h, so multiply by h to get the gradient of w₂.',
  'Backward 3. For the same step, multiply by w₂ to get the gradient of h.',
  'Backward 4. Pass through ReLU. Its slope is 1 when z is positive and 0 otherwise.',
  'Backward 5. z = w₁ · x, so multiply by x to get the gradient of w₁.',
]

interface BoxProps {
  x: number
  y: number
  name: string
  value?: number
  gradient?: number
  weight?: boolean
}

function Box({ x, y, name, value, gradient, weight }: BoxProps) {
  return (
    <g>
      <rect
        x={x - 38}
        y={y - 25}
        width={76}
        height={50}
        rx={9}
        fill="var(--surface)"
        stroke={weight ? C.violet : C.faint}
        strokeWidth={weight ? 2 : 1.5}
      />
      <text x={x} y={y - 6} textAnchor="middle" className="viz-label" fill={C.ink}>
        {name}
      </text>
      <text x={x} y={y + 14} textAnchor="middle" className="bar-value" fontSize={13}>
        {value === undefined ? '?' : fmt(value, 3)}
      </text>
      {gradient !== undefined && (
        <text x={x} y={y + 42} textAnchor="middle" fontSize={13} fontWeight={650} fill={C.orange}>
          {fmt(gradient, 3)}
        </text>
      )}
    </g>
  )
}

const COLUMNS = { x: 50, z: 185, h: 320, y: 455, L: 590 }
const ROW = 150

export function BackpropViz() {
  const [w1, setW1] = useState(1.5)
  const [w2, setW2] = useState(0.5)
  const [step, setStep] = useState(0)
  const z = w1 * INPUT
  const h = relu(z)
  const guess = w2 * h
  const loss = (guess - TARGET) ** 2
  const dGuess = 2 * (guess - TARGET)
  const dW2 = dGuess * h
  const dH = dGuess * w2
  const dZ = z > 0 ? dH : 0
  const dW1 = dZ * INPUT
  const from = (n: number, value: number) => (step >= n ? value : undefined)
  const arrows: [number, number, number, number, boolean][] = [
    [COLUMNS.x + 40, ROW, COLUMNS.z - 42, ROW, false],
    [COLUMNS.z + 40, ROW, COLUMNS.h - 42, ROW, step >= 8],
    [COLUMNS.h + 40, ROW, COLUMNS.y - 42, ROW, step >= 7],
    [COLUMNS.y + 40, ROW, COLUMNS.L - 42, ROW, step >= 5],
    [COLUMNS.z, 78, COLUMNS.z, ROW - 28, step >= 9],
    [COLUMNS.y, 78, COLUMNS.y, ROW - 28, step >= 6],
  ]

  return (
    <Figure
      caption="Black numbers are values from the forward pass. Orange numbers are gradients from the backward pass. They say how much the loss changes when that box goes up a little. Violet boxes are the weights we can change."
      controls={
        <>
          <button className="button" onClick={() => setStep(Math.min(STEPS, step + 1))} disabled={step === STEPS}>
            Next step ({step} of {STEPS})
          </button>
          <button className="button" onClick={() => setStep(step === STEPS ? 0 : STEPS)}>
            {step === STEPS ? 'Clear' : 'Show all steps'}
          </button>
          <button
            className="button"
            disabled={step < STEPS}
            onClick={() => {
              setW1(w1 - RATE * dW1)
              setW2(w2 - RATE * dW2)
            }}
          >
            Update the weights
          </button>
          <Slider label="w_1" value={w1} onChange={setW1} min={-2} max={2} step={0.05} digits={2} color={C.violet} />
          <Slider label="w_2" value={w2} onChange={setW2} min={-2} max={2} step={0.05} digits={2} color={C.violet} />
          <Readout label="L\ \text{(loss)}" value={step >= 4 ? fmt(loss, 4) : '?'} color={C.blue} />
        </>
      }
    >
      <svg viewBox="0 0 640 262">
        {arrows.map(([x1, y1, x2, y2, back], i) => {
          const [dx, dy] = [Math.sign(x2 - x1), Math.sign(y2 - y1)]
          return (
            <g key={i} stroke={back ? C.orange : C.muted} fill={back ? C.orange : C.muted}>
              <line x1={x1} y1={y1} x2={x2 - dx * 6} y2={y2 - dy * 6} strokeWidth={back ? 2.5 : 1.5} />
              <path d={`M${x2},${y2} l${-dx * 9 - dy * 4},${-dy * 9 - dx * 4} l${dy * 8},${dx * 8} Z`} stroke="none" />
            </g>
          )
        })}
        <Box x={COLUMNS.x} y={ROW} name="x" value={INPUT} />
        <Box x={COLUMNS.z} y={50} name="w₁" value={w1} weight />
        <Box x={COLUMNS.y} y={50} name="w₂" value={w2} weight />
        <text x={COLUMNS.z + 46} y={54} fontSize={13} fontWeight={650} fill={C.orange}>
          {step >= 9 && fmt(dW1, 3)}
        </text>
        <text x={COLUMNS.y + 46} y={54} fontSize={13} fontWeight={650} fill={C.orange}>
          {step >= 6 && fmt(dW2, 3)}
        </text>
        <Box x={COLUMNS.z} y={ROW} name="z" value={from(1, z)} gradient={from(8, dZ)} />
        <Box x={COLUMNS.h} y={ROW} name="h" value={from(2, h)} gradient={from(7, dH)} />
        <Box x={COLUMNS.y} y={ROW} name="ŷ" value={from(3, guess)} gradient={from(5, dGuess)} />
        <Box x={COLUMNS.L} y={ROW} name="L" value={from(4, loss)} gradient={from(5, 1)} />
        <text x={320} y={246} textAnchor="middle" fontSize={14} fill={C.ink}>
          {step ? STORY[step - 1] : 'Press “Next step” to start the forward pass.'}
        </text>
      </svg>
    </Figure>
  )
}
