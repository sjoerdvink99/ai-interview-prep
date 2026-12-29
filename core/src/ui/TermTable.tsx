import type { ReactNode } from 'react'
import type { Term } from '../curriculum'

export function TermTable({ entries, source }: { entries: Term[]; source?: (i: number) => ReactNode }) {
  return (
    <div className="glossary-scroll">
      <table className="glossary">
        <thead>
          <tr>
            <th>Term</th>
            <th>Meaning</th>
            <th>Example</th>
            {source && <th>Lesson</th>}
          </tr>
        </thead>
        <tbody>
          {entries.map(([term, meaning, example], i) => (
            <tr key={term + i}>
              <td className="glossary-term">{term}</td>
              <td>{meaning}</td>
              <td className="glossary-example">{example}</td>
              {source && <td className="glossary-source">{source(i)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
