import type { ReactNode } from 'react'
import type { Papers } from '../papers'
import './papers.css'

interface PaperListProps<Id extends string> {
  papers: Papers<Id>
  ids: readonly Id[]
  source?: (id: Id) => ReactNode
}

export function PaperList<Id extends string>({ papers, ids, source }: PaperListProps<Id>) {
  return (
    <ul className="papers">
      {ids.map((id) => {
        const { authors, year, title, venue, url, point } = papers[id]
        return (
          <li key={id}>
            <a href={url} target="_blank" rel="noopener">
              {title}
            </a>
            <small>
              {authors}, {year}. {venue}.{source && <> {source(id)}</>}
            </small>
            <p>{point}</p>
          </li>
        )
      })}
    </ul>
  )
}
