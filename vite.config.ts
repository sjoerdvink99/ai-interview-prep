import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { catalog } from './core/build/catalog.ts'
import { externalLinks } from './core/build/externalLinks.ts'
import { progressFile } from './core/build/progressFile.ts'
import { COURSES, COURSES_DIR } from './core/src/courses.ts'

const root = import.meta.dirname
const coursesRoot = resolve(root, COURSES_DIR)
const courses = COURSES.map((course) => course.id)

export default defineConfig({
  server: { port: 5200, strictPort: true },
  resolve: { alias: { '@core': resolve(root, 'core/src') } },
  plugins: [
    catalog(coursesRoot, courses),
    progressFile(process.env.PROGRESS_FILE ?? resolve(root, 'progress.json')),
    {
      enforce: 'pre',
      ...mdx({ remarkPlugins: [[remarkGfm, { singleTilde: false }], remarkMath], rehypePlugins: [rehypeKatex, externalLinks] }),
    },
    react({ include: /\.(mdx|tsx?)$/ }),
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        ...Object.fromEntries(courses.map((course) => [course, resolve(coursesRoot, course, 'index.html')])),
      },
    },
  },
})
