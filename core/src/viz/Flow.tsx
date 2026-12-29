import { useState } from 'react'

export interface FlowNode {
  name: string
  value?: string
  detail: string
  color?: string
}

export function Flow({ nodes, caption }: { nodes: readonly FlowNode[]; caption: string }) {
  const [selected, setSelected] = useState(0)
  const node = nodes[selected]
  return (
    <figure className="figure flow">
      <ol className="flow-nodes">
        {nodes.map((n, i) => (
          <li key={n.name}>
            <button
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              style={n.color ? ({ '--accent': n.color } as React.CSSProperties) : undefined}
            >
              <strong>{n.name}</strong>
              {n.value && <span>{n.value}</span>}
            </button>
          </li>
        ))}
      </ol>
      <p className="flow-detail" aria-live="polite">
        <strong>{node.name}.</strong> {node.detail}
      </p>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
