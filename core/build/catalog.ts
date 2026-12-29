import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkMdx from 'remark-mdx'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { visit } from 'unist-util-visit'
import type { Root, RootContent } from 'mdast'
import type { MdxJsxFlowElement } from 'mdast-util-mdx-jsx'
import { lessonPath, type Catalog, type LessonEntry, type ModuleEntry } from '../src/catalog.ts'

const VIRTUAL = 'virtual:catalog'
const RESOLVED = `\0${VIRTUAL}`
const MODULE_FOLDER = /^(\d+)-([a-z0-9]+(?:-[a-z0-9]+)*)$/
const LESSON_FILE = /^(\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.mdx$/
const WORDS_PER_MINUTE = 180
const MINUTES_PER_FIGURE = 2
const MINUTES_PER_QUESTION = 1
const MIN_MINUTES = 5

interface Meta {
  title: string
  summary: string
  goals: string[]
}

interface ModuleInfo {
  title: string
  blurb: string
}

class ContentError extends Error {
  constructor(file: string, message: string) {
    super(`${file}: ${message}`)
    this.name = 'ContentError'
  }
}

const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm, { singleTilde: false }).use(remarkMath)

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0

const isElement = (node: RootContent, name: string): node is MdxJsxFlowElement => node.type === 'mdxJsxFlowElement' && node.name === name

function parse(source: string, file: string) {
  try {
    return parser.parse(source) as Root
  } catch (error) {
    throw new ContentError(file, `invalid MDX (${(error as Error).message})`)
  }
}

function readMeta(source: string, tree: Root, file: string): Meta {
  for (const node of tree.children) {
    if (node.type !== 'mdxjsEsm') continue
    for (const statement of node.data?.estree?.body ?? []) {
      if (statement.type !== 'ExportNamedDeclaration' || statement.declaration?.type !== 'VariableDeclaration') continue
      const declarator = statement.declaration.declarations.find((d) => d.id.type === 'Identifier' && d.id.name === 'meta')
      const init = declarator?.init as { start?: number; end?: number } | null | undefined
      if (init?.start === undefined || init.end === undefined) continue
      return validateMeta(new Function(`return (${source.slice(init.start, init.end)})`)(), file)
    }
  }
  throw new ContentError(file, 'missing "export const meta = { title, summary, goals }"')
}

function validateMeta(meta: Partial<Meta>, file: string): Meta {
  if (!isText(meta.title)) throw new ContentError(file, 'meta.title must be a non-empty string')
  if (!isText(meta.summary)) throw new ContentError(file, 'meta.summary must be a non-empty string')
  if (!Array.isArray(meta.goals) || !meta.goals.length || !meta.goals.every(isText)) {
    throw new ContentError(file, 'meta.goals must be a non-empty list of strings')
  }
  return meta as Meta
}

function readModuleInfo(folder: string): ModuleInfo {
  const file = join(folder, 'module.json')
  if (!existsSync(file)) throw new ContentError(folder, 'missing module.json with { "title", "blurb" }')
  const info = JSON.parse(readFileSync(file, 'utf8')) as Partial<ModuleInfo>
  if (!isText(info.title) || !isText(info.blurb)) throw new ContentError(file, 'needs a non-empty "title" and "blurb"')
  return info as ModuleInfo
}

function countQuestions(tree: Root, file: string) {
  const questions = tree.children.filter((node) => isElement(node, 'Question'))
  const unanswered = questions.findIndex((question) => !(question.children as RootContent[]).some((child) => isElement(child, 'Answer')))
  if (unanswered >= 0) throw new ContentError(file, `question ${unanswered + 1} has no <Answer>`)
  return questions.length
}

function estimateMinutes(tree: Root, questions: number) {
  let words = 0
  let figures = 0
  visit(tree, (node) => {
    if (node.type === 'text') words += node.value.split(/\s+/).filter(Boolean).length
    if (node.type === 'mdxJsxFlowElement' && node.name && /Viz$|Playground$/.test(node.name)) figures += 1
  })
  return Math.max(MIN_MINUTES, Math.round(words / WORDS_PER_MINUTE + figures * MINUTES_PER_FIGURE + questions * MINUTES_PER_QUESTION))
}

function readLesson(content: string, folder: string, name: string, moduleId: string, number: string): LessonEntry {
  const file = join(content, folder, name)
  const source = readFileSync(file, 'utf8')
  const tree = parse(source, file)
  const meta = readMeta(source, tree, file)
  const id = name.match(LESSON_FILE)![2]
  const path = lessonPath(moduleId, id)
  const questions = countQuestions(tree, file)
  return {
    id,
    file: `${folder}/${name}`,
    path,
    number,
    moduleId,
    title: meta.title,
    summary: meta.summary,
    goals: meta.goals,
    minutes: estimateMinutes(tree, questions),
  }
}

function readModule(content: string, folder: string, index: number): ModuleEntry {
  const match = folder.match(MODULE_FOLDER)
  if (!match) throw new ContentError(join(content, folder), 'module folders are named <index>-<kebab-id>, e.g. 3-calculus')
  if (Number(match[1]) !== index)
    throw new ContentError(join(content, folder), `expected prefix ${index}: module prefixes run 0, 1, 2, … without gaps`)
  const id = match[2]
  const names = readdirSync(join(content, folder)).filter((name) => name.endsWith('.mdx'))
  const invalid = names.find((name) => !LESSON_FILE.test(name))
  if (invalid) throw new ContentError(join(content, folder, invalid), 'lesson files are named <nn>-<kebab-id>.mdx, e.g. 03-chain-rule.mdx')
  if (!names.length) throw new ContentError(join(content, folder), 'a module needs at least one lesson')
  return {
    id,
    index,
    ...readModuleInfo(join(content, folder)),
    lessons: names.sort().map((name, i) => readLesson(content, folder, name, id, `${index}.${i + 1}`)),
  }
}

function readCourse(root: string, course: string): ModuleEntry[] {
  const content = join(root, course, 'src', 'content')
  return readdirSync(content)
    .filter((name) => statSync(join(content, name)).isDirectory())
    .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10))
    .map((folder, index) => readModule(content, folder, index))
}

export function readCatalog(root: string, courses: readonly string[]): Catalog {
  return Object.fromEntries(courses.map((course) => [course, readCourse(root, course)]))
}

export function catalog(root: string, courses: readonly string[]): Plugin {
  let cache: Catalog | null = null
  const build = () => (cache ??= readCatalog(root, courses))
  const ids = [RESOLVED, ...courses.map((course) => `${RESOLVED}/${course}`)]

  const invalidate = (server: ViteDevServer, file: string, structural: boolean) => {
    if (relative(root, file).startsWith('..') || !/\.mdx$|module\.json$/.test(file)) return
    cache = null
    for (const id of ids) {
      const module = server.moduleGraph.getModuleById(id)
      if (module) server.moduleGraph.invalidateModule(module)
    }
    if (structural) server.ws.send({ type: 'full-reload' })
  }

  return {
    name: 'course-catalog',
    resolveId: (id) => (id === VIRTUAL || id.startsWith(`${VIRTUAL}/`) ? `\0${id}` : undefined),
    load(id) {
      if (id === RESOLVED) return `export default ${JSON.stringify(build())}`
      if (!id.startsWith(`${RESOLVED}/`)) return
      const course = id.slice(RESOLVED.length + 1)
      const modules = build()[course]
      if (!modules) throw new Error(`Unknown course "${course}" in ${VIRTUAL}`)
      return `export default ${JSON.stringify(modules)}`
    },
    configureServer(server) {
      server.watcher.on('add', (file) => invalidate(server, file, true))
      server.watcher.on('unlink', (file) => invalidate(server, file, true))
      server.watcher.on('change', (file) => invalidate(server, file, file.endsWith('module.json')))
    },
  }
}
