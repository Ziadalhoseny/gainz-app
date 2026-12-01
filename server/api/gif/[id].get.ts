import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
// Same-origin GIF proxy: retries the source, caches files on disk, and serves them with
// long browser caching. Users never hit the third-party host directly (hotlink/rate/network issues).
const DIR = join(process.env.GAINZ_GIF_CACHE || '/tmp/gainz-gifs')
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
export default defineEventHandler(async (event) => {
  const id = (getRouterParam(event, 'id') || '').replace(/\.gif$/, '')
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) throw createError({ statusCode: 400, statusMessage: 'Bad id' })
  setHeader(event, 'Content-Type', 'image/gif')
  const file = join(DIR, id + '.gif')
  try { const b = await readFile(file); setHeader(event, 'Cache-Control', 'public, max-age=2592000, immutable'); return b } catch {}
  let status = 0
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(`https://static.exercisedb.dev/media/${id}.gif`, { headers: { 'User-Agent': 'Mozilla/5.0 GainZ' } })
      status = r.status
      if (r.ok) {
        const b = Buffer.from(await r.arrayBuffer())
        await mkdir(DIR, { recursive: true }); await writeFile(file, b).catch(() => {})
        setHeader(event, 'Cache-Control', 'public, max-age=2592000, immutable'); return b
      }
      if (status === 404) break
    } catch { status = 502 }
    await sleep(400 * 2 ** i)
  }
  setHeader(event, 'Cache-Control', 'public, max-age=300')
  setResponseStatus(event, status === 404 ? 404 : 502)
  return ''
})
