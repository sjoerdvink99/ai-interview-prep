import { afterAll, beforeAll, expect, test } from 'bun:test'
import { join } from 'node:path'
import { createElement, type ComponentType } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer, type ViteDevServer } from 'vite'
import { cheatsheetPath } from '../src/cheatsheet'
import { COURSES, COURSES_DIR } from '../src/courses'
import type { BaseMeta, Module } from '../src/curriculum'

const root = join(import.meta.dir, '..', '..')
let server: ViteDevServer

beforeAll(async () => {
  server = await createServer({
    root,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
  })
})

afterAll(() => server.close())

const load = async <T>(file: string) => (await server.ssrLoadModule(file)) as T

function renderAt(App: ComponentType, path: string) {
  window.location.hash = `#${path}`
  const html = renderToString(createElement(App))
  expect(html, path).not.toContain('katex-error')
  for (const [link] of html.matchAll(/<a [^>]*href="https?:[^>]*>/g)) expect(link, path).toContain('target="_blank"')
  return html
}

test.each(COURSES.map(({ id }) => id))(
  'every page of %s renders without math errors',
  async (course) => {
    const source = `/${COURSES_DIR}/${course}/src`
    const { App } = await load<{ App: ComponentType }>(`${source}/App.tsx`)
    const { modules } = await load<{ modules: Module<BaseMeta>[] }>(`${source}/curriculum.ts`)
    expect(renderAt(App, '/')).toContain('Overview')
    for (const { path, lessons } of modules.map(({ id, lessons }) => ({ path: cheatsheetPath(id), lessons }))) {
      expect(renderAt(App, path), path).toContain('cheatsheet')
      for (const lesson of lessons) expect(renderAt(App, lesson.path), lesson.path).toContain('class="checkpoint')
    }
    renderAt(App, '/notation')
    renderAt(App, '/glossary')
  },
  60_000,
)

test('the dashboard lists every course', async () => {
  const { Dashboard } = await load<{ Dashboard: ComponentType }>('/hub/src/pages/Dashboard.tsx')
  const html = renderToString(createElement(Dashboard))
  for (const { id } of COURSES) expect(html).toContain(`/${COURSES_DIR}/${id}/`)
})
