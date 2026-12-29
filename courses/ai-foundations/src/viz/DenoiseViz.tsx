import { useMemo, useState } from 'react'
import { denoiseStep, guessClean, PICTURES, SIZE, type Picture } from '../lib/diffusion'
import { gaussianSampler, range } from '@core/lib/math'
import { ControlLabel, Figure, Readout, Segmented, Slider } from '@core/viz/Figure'

const STEPS = 20
const PROMPTS = ['no prompt', 'smile', 'house', 'tree'] as const
type Prompt = (typeof PROMPTS)[number]

function PixelGrid({ pixels, title }: { pixels: readonly number[]; title: string }) {
  return (
    <svg viewBox="0 0 120 134">
      <text x={60} y={9} textAnchor="middle" className="viz-text" style={{ fontSize: 8 }}>
        {title}
      </text>
      {pixels.map((value, i) => (
        <rect
          key={i}
          x={(i % SIZE) * 10}
          y={14 + Math.floor(i / SIZE) * 10}
          width={9.5}
          height={9.5}
          rx={1.5}
          fill={`color-mix(in srgb, var(--c1) ${Math.round(Math.max(0, Math.min(1, (value + 1.5) / 3)) * 100)}%, var(--surface-2))`}
        />
      ))}
    </svg>
  )
}

export function DenoiseViz() {
  const [seed, setSeed] = useState(3)
  const [prompt, setPrompt] = useState<Prompt>('no prompt')
  const [step, setStep] = useState(0)
  const options = useMemo(() => (prompt === 'no prompt' ? (Object.keys(PICTURES) as Picture[]) : [prompt]), [prompt])
  const frames = useMemo(() => {
    const noise = gaussianSampler(seed)
    return range(STEPS).reduce<number[][]>(
      (all, i) => [...all, denoiseStep(all[i], 1 - i / STEPS, 1 - (i + 1) / STEPS, options)],
      [range(SIZE * SIZE).map(noise)],
    )
  }, [seed, options])
  const time = 1 - step / STEPS

  return (
    <Figure
      caption="Left: the picture so far, starting from pure noise. Right: the best guess of the finished picture at this moment. This toy denoiser knows only three pictures, so its best guess can be computed exactly. Early guesses are a blurry mix."
      controls={
        <>
          <Slider label="\text{denoising step}" value={step} onChange={setStep} min={0} max={STEPS} step={1} digits={0} />
          <Readout label="\text{noise level}" value={`${Math.round(time * 100)}%`} />
          <ControlLabel>Prompt</ControlLabel>
          <Segmented options={PROMPTS} value={prompt} onChange={setPrompt} />
          <button
            className="button"
            onClick={() => {
              setSeed(seed + 1)
              setStep(0)
            }}
          >
            New random noise
          </button>
        </>
      }
    >
      <div className="panels pixel-panels">
        <PixelGrid pixels={frames[step]} title="picture so far" />
        <PixelGrid pixels={guessClean(frames[step], time, options)} title="guess of the final picture" />
      </div>
    </Figure>
  )
}
