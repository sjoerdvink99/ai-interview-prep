# Contributing

Found a mistake? [Open an issue](https://github.com/sjoerdvink99/ai-interview-prep/issues/new/choose) or send a pull request with a link to the source.

## Commands

| Command | What it does |
| --- | --- |
| `bun dev` | Starts the site at http://localhost:5200 |
| `bun run check` | Runs everything that GitHub runs on a pull request |
| `bun run format` | Formats the code |
| `bun run new` | Creates a module or a lesson |

## Structure

```
core/       code shared by all courses, imported as @core/*
  build/    Vite plugins that read the lessons and save progress
  scripts/  the command behind `bun run new`
  src/      course list, progress, pages and figure parts
  test/     tests for the shared code and for all lessons
courses/    one folder per course
  PLAN.md   writing rules, curriculum and sources
  src/      lessons in content/, figures in viz/, calculations in lib/
  test/     tests for the calculations
hub/        the dashboard
```

## Add a lesson

```sh
bun run new lesson <course> <module-id> <lesson-id> --title "Title"
bun run new module <course> <module-id> --title "Title" --blurb "One sentence." --lessons first,second
```

1. Read the `PLAN.md` of the course and one lesson from the same module.
2. Replace every `TODO` in the new files.
3. Add one line for a new lesson to the module's `cheatsheet.ts`, and add it to the curriculum in `PLAN.md`.
4. Run `bun run check`.

The [full guide](.claude/skills/add-module/SKILL.md) explains the parts of a lesson and how to write good questions. Claude Code uses the same guide.

Never rename the id of a course, module or lesson, because saved progress depends on it. Changing the number in front of a folder or file is safe.

## Add a course

1. Copy `index.html` and the files directly inside `src/` and `src/pages/` from the closest course.
2. Add the course to `COURSES` in `core/src/courses.ts`.
3. Write a `PLAN.md`, then add modules with `bun run new module`.

## Rules

- Write plain, short sentences and define every term.
- Take every number from its original source and link to it. Say so when data is invented.
- Figures compute their numbers. Put the calculation in `lib/` and test it.
- Do not write comments in code.
- Use [conventional commits](https://www.conventionalcommits.org), such as `fix: correct the KV cache formula`.
