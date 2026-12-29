import { closeSync, existsSync, fsyncSync, openSync, readFileSync, renameSync, writeSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { applyChanges, EMPTY_PROGRESS, parseChanges, parseProgress, renameCourses, type Progress } from '../src/progress.ts'

export const PROGRESS_URL = '/api/progress'
const MAX_BODY_BYTES = 1_000_000

class RequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

export function readProgress(file: string): Progress {
  if (!existsSync(file)) return EMPTY_PROGRESS
  try {
    return renameCourses(parseProgress(JSON.parse(readFileSync(file, 'utf8'))))
  } catch (error) {
    throw new Error(`The file ${file} cannot be read, so nothing was changed. ${(error as Error).message}`, { cause: error })
  }
}

export function writeProgress(file: string, progress: Progress) {
  const lessons = Object.fromEntries(Object.entries(progress.lessons).sort(([a], [b]) => (a < b ? -1 : 1)))
  const temporary = `${file}.${process.pid}.tmp`
  const handle = openSync(temporary, 'w')
  try {
    writeSync(handle, `${JSON.stringify({ ...progress, lessons }, null, 2)}\n`)
    fsyncSync(handle)
  } finally {
    closeSync(handle)
  }
  renameSync(temporary, file)
}

async function readBody(request: IncomingMessage) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new RequestError(413, 'This change is too large.')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function parseBody(body: string) {
  try {
    return parseChanges(JSON.parse(body))
  } catch (error) {
    throw new RequestError(400, (error as Error).message)
  }
}

function requireSameSite({ headers }: IncomingMessage) {
  const { origin, host } = headers
  if (origin && origin !== `http://${host}` && origin !== `https://${host}`)
    throw new RequestError(403, 'Only this site can use this address.')
}

async function respond(file: string, request: IncomingMessage) {
  requireSameSite(request)
  if (request.method === 'GET') return readProgress(file)
  if (request.method !== 'POST') throw new RequestError(405, 'Use GET or POST.')
  if (!request.headers['content-type']?.startsWith('application/json')) throw new RequestError(415, 'Send JSON.')
  const changes = parseBody(await readBody(request))
  const progress = applyChanges(readProgress(file), changes)
  writeProgress(file, progress)
  return progress
}

export async function handleProgress(file: string, request: IncomingMessage, response: ServerResponse) {
  const send = (status: number, body: unknown) => {
    response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    response.end(JSON.stringify(body))
  }
  try {
    send(200, await respond(file, request))
  } catch (error) {
    send(error instanceof RequestError ? error.status : 500, { error: (error as Error).message })
  }
}

export function progressFile(file: string): Plugin {
  const middleware = (request: IncomingMessage, response: ServerResponse) => void handleProgress(file, request, response)
  return {
    name: 'progress-file',
    config: () => ({ server: { watch: { ignored: [file, `${file}.*.tmp`] } } }),
    configureServer: (server) => void server.middlewares.use(PROGRESS_URL, middleware),
    configurePreviewServer: (server) => void server.middlewares.use(PROGRESS_URL, middleware),
  }
}
