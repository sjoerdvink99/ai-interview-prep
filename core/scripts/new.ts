import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { COURSES, COURSES_DIR } from '../src/courses'

const ROOT = join(import.meta.dirname, '..', '..')
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const PLACEHOLDER = 'TODO'

const USAGE = `Usage:
  bun run new module <course> <module-id> --title "Title" --blurb "One sentence." --lessons first-lesson,second-lesson
  bun run new lesson <course> <module-id> <lesson-id> [--title "Title"]

Courses: ${COURSES.map((course) => course.id).join(', ')}`

function fail(message: string): never {
  console.error(`${message}\n\n${USAGE}`)
  process.exit(1)
}

const humanize = (id: string) => id.charAt(0).toUpperCase() + id.slice(1).replaceAll('-', ' ')

const contentDir = (course: string) => {
  if (!COURSES.some((c) => c.id === course)) fail(`Unknown course "${course}".`)
  return join(ROOT, COURSES_DIR, course, 'src', 'content')
}

const folders = (content: string) => readdirSync(content).filter((name) => /^\d+-/.test(name))

function findModule(content: string, moduleId: string) {
  const folder = folders(content).find((name) => name.replace(/^\d+-/, '') === moduleId)
  if (!folder) fail(`No module "${moduleId}". Existing: ${folders(content).join(', ')}`)
  return join(content, folder)
}

function lessonSource(title: string) {
  return `export const meta = {
  title: '${title.replaceAll("'", "\\'")}',
  summary: '${PLACEHOLDER}',
  goals: ['${PLACEHOLDER}'],
}

${PLACEHOLDER}

<Question>
${PLACEHOLDER}

<Answer>
${PLACEHOLDER}
</Answer>
</Question>
`
}

function cheatsheetSource(lessonIds: string[]) {
  return `import type { Cheatsheet } from '@core/cheatsheet'

export default {
  ideas: {
${lessonIds.map((id) => `    '${id}': '${PLACEHOLDER}',`).join('\n')}
  },
  terms: [['${PLACEHOLDER}', '${PLACEHOLDER}']],
  rules: ['${PLACEHOLDER}'],
} satisfies Cheatsheet
`
}

function writeLesson(folder: string, lessonId: string, title: string) {
  if (!KEBAB.test(lessonId)) fail(`Lesson id "${lessonId}" must be kebab-case.`)
  const existing = readdirSync(folder).filter((name) => name.endsWith('.mdx'))
  if (existing.some((name) => name.replace(/^\d+-/, '') === `${lessonId}.mdx`)) fail(`Lesson "${lessonId}" already exists in ${folder}.`)
  const file = join(folder, `${String(existing.length + 1).padStart(2, '0')}-${lessonId}.mdx`)
  writeFileSync(file, lessonSource(title))
  return file
}

function newModule(course: string, moduleId: string, values: { title?: string; blurb?: string; lessons?: string }) {
  const content = contentDir(course)
  if (!KEBAB.test(moduleId)) fail(`Module id "${moduleId}" must be kebab-case.`)
  if (!values.title || !values.blurb || !values.lessons) fail('A module needs --title, --blurb and --lessons.')
  if (folders(content).some((name) => name.replace(/^\d+-/, '') === moduleId)) fail(`Module "${moduleId}" already exists.`)
  const folder = join(content, `${folders(content).length}-${moduleId}`)
  mkdirSync(folder)
  writeFileSync(join(folder, 'module.json'), `${JSON.stringify({ title: values.title, blurb: values.blurb }, null, 2)}\n`)
  const lessonIds = values.lessons.split(',').map((id) => id.trim())
  const files = lessonIds.map((id) => writeLesson(folder, id, humanize(id)))
  const cheatsheet = join(folder, 'cheatsheet.ts')
  writeFileSync(cheatsheet, cheatsheetSource(lessonIds))
  return [join(folder, 'module.json'), ...files, cheatsheet]
}

function newLesson(course: string, moduleId: string, lessonId: string, title?: string) {
  const folder = findModule(contentDir(course), moduleId)
  if (!existsSync(join(folder, 'module.json'))) fail(`${folder} has no module.json.`)
  return [writeLesson(folder, lessonId, title ?? humanize(lessonId))]
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { title: { type: 'string' }, blurb: { type: 'string' }, lessons: { type: 'string' } },
})

const [kind, course, moduleId, lessonId] = positionals
const created =
  kind === 'module' && course && moduleId
    ? newModule(course, moduleId, values)
    : kind === 'lesson' && course && moduleId && lessonId
      ? newLesson(course, moduleId, lessonId, values.title)
      : fail('Missing arguments.')

console.log(
  `Created:\n${created.map((file) => `  ${file.slice(ROOT.length + 1)}`).join('\n')}\n\nReplace every ${PLACEHOLDER}, then run: bun run check`,
)
