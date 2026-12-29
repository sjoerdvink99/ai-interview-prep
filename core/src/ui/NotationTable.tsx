import type { NotationEntry } from '../curriculum'
import { M } from './M'

export function NotationTable({ entries, source }: { entries: NotationEntry[]; source?: (i: number) => React.ReactNode }) {
  return (
    <div className="notation-scroll">
      <table className="notation">
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Read aloud</th>
            <th>Meaning</th>
            {source && <th>Lesson</th>}
          </tr>
        </thead>
        <tbody>
          {entries.map(([tex, read, meaning], i) => (
            <tr key={tex + i}>
              <td className="notation-symbol">
                <M>{tex}</M>
              </td>
              <td className="notation-read">{read}</td>
              <td>{meaning}</td>
              {source && <td className="notation-source">{source(i)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
