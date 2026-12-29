import type { ReactNode } from 'react'
import { M } from '../ui/M'

export function Figure({ children, controls, caption }: { children: ReactNode; controls?: ReactNode; caption?: ReactNode }) {
  return (
    <figure className="figure">
      <div className={`figure-body ${controls ? 'has-controls' : ''}`}>
        <div className="figure-canvas">{children}</div>
        {controls && <div className="figure-controls">{controls}</div>}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

const IS_MATH = /[\\_^=]|^.$/

function QuantityName({ children }: { children: string }) {
  return IS_MATH.test(children) ? <M>{children}</M> : <span>{children}</span>
}

interface SliderProps {
  label: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step?: number
  color?: string
  digits?: number
}

export function Slider({ label, value, onChange, min, max, step = 0.1, color, digits = 1 }: SliderProps) {
  return (
    <label className="slider" style={color ? ({ '--accent': color } as React.CSSProperties) : undefined}>
      <span className="slider-head">
        <QuantityName>{label}</QuantityName>
        <output>{value.toFixed(digits)}</output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

export function Readout({ label, value, color }: { label: string; value: ReactNode; color?: string }) {
  return (
    <div className="readout">
      {color && <i style={{ background: color }} />}
      <QuantityName>{label}</QuantityName>
      <output>{value}</output>
    </div>
  )
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[] | { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  const list = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  return (
    <div className="segmented" role="radiogroup">
      {list.map((o) => (
        <button key={o.value} role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  )
}

export function Formula({ children }: { children: string }) {
  return (
    <div className="formula">
      <M>{`\\displaystyle ${children}`}</M>
    </div>
  )
}

export function Divider() {
  return <hr className="controls-divider" />
}

export function ControlLabel({ children }: { children: ReactNode }) {
  return <p className="control-label">{children}</p>
}
