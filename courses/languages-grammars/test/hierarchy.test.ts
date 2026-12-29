import { expect, test } from 'bun:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { HierarchyViz } from '../src/viz/HierarchyViz'

test('every class of the Chomsky hierarchy is drawn inside the next larger one', () => {
  const html = renderToStaticMarkup(createElement(HierarchyViz))
  const widths = [...html.matchAll(/<rect[^>]* width="([\d.]+)"/g)].map((m) => Number(m[1]))
  const types = [...html.matchAll(/>Type (?:<!-- -->)?(\d)/g)].map((m) => Number(m[1]))
  expect(types).toEqual([0, 1, 2, 3])
  expect(widths).toHaveLength(4)
  expect(widths).toEqual([...widths].sort((a, b) => b - a))
})
