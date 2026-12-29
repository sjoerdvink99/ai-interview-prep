import type { ReactNode } from 'react'
import './choices.css'

interface ChoicesProps<T extends string> {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export function Choices<T extends string>({ options, value, onChange }: ChoicesProps<T>) {
  return (
    <div className="choices">
      {options.map((option) => (
        <button key={option.value} aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  )
}

interface DetailProps {
  title: string
  text: ReactNode
  facts?: readonly (readonly [string, ReactNode])[]
}

export function Detail({ title, text, facts = [] }: DetailProps) {
  return (
    <div className="detail" aria-live="polite">
      <h4>{title}</h4>
      <p>{text}</p>
      {facts.length > 0 && (
        <dl>
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
