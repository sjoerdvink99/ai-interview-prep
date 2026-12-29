import { useEffect, useState } from 'react'

export function Stepper({ step, max, onChange, label }: { step: number; max: number; onChange: (n: number) => void; label?: string }) {
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    if (step >= max) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => onChange(step + 1), 650)
    return () => clearTimeout(t)
  }, [playing, step, max, onChange])
  const go = (n: number) => onChange(Math.max(0, Math.min(max, n)))
  return (
    <div className="stepper">
      <button onClick={() => go(0)} aria-label="Reset" disabled={step === 0}>
        ⏮
      </button>
      <button onClick={() => go(step - 1)} aria-label="Back" disabled={step === 0}>
        ‹
      </button>
      <button className="play" onClick={() => (step >= max ? (go(0), setPlaying(true)) : setPlaying(!playing))}>
        {playing ? 'Pause' : 'Play'}
      </button>
      <button onClick={() => go(step + 1)} aria-label="Forward" disabled={step >= max}>
        ›
      </button>
      <button onClick={() => go(max)} aria-label="End" disabled={step >= max}>
        ⏭
      </button>
      <input type="range" min={0} max={max} value={step} onChange={(e) => (setPlaying(false), go(Number(e.target.value)))} />
      <output>{label ?? `${step} / ${max}`}</output>
    </div>
  )
}
