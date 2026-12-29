import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Glob } from 'bun'

const COURSES = join(import.meta.dir, '../../courses')
const files = [...new Glob('*/src/content/*/*.mdx').scanSync(COURSES)]
const place = (file: string) => {
  const [course, , , module, lesson] = file.split('/')
  return { course, path: `${module.replace(/^\d+-/, '')}/${lesson.replace(/^\d+-|\.mdx$/g, '')}` }
}
const lessons = new Set(files.map(place).map(({ course, path }) => `${course}/${path}`))

test('every link to a lesson leads to an existing lesson', () => {
  const broken = files.flatMap((file) => {
    const text = readFileSync(join(COURSES, file), 'utf8')
    return [...text.matchAll(/\]\((?:\/courses\/([\w-]+)\/)?#\/learn\/([\w-]+\/[\w-]+)\)/g)]
      .filter(([, course, path]) => !lessons.has(`${course ?? place(file).course}/${path}`))
      .map(([link]) => `${file} ${link}`)
  })
  expect(broken).toEqual([])
})
