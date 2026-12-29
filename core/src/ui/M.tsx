import { renderToString } from 'katex'
import { useMemo } from 'react'

export function M({ children, block = false }: { children: string; block?: boolean }) {
  const html = useMemo(
    () => renderToString(children, { displayMode: block, throwOnError: false, trust: true, strict: false }),
    [children, block],
  )
  return <span className={block ? 'math-block' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
}
