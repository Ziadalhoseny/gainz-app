import library from '../data/exercises.json'
// The exercise library is bundled with the app (only exercises whose GIF exists at the source),
// so lists never depend on the rate-limited upstream API and never show a dead GIF.
const clean = (v: unknown, max = 60) => String(v ?? '').toLowerCase().slice(0, max).replace(/[^\p{L}\p{N} \-_.,'()]/gu, '').trim()
export default defineEventHandler((event) => {
  const q = getQuery(event)
  const limit = Math.min(Math.max(parseInt(String(q.limit || '24'), 10) || 24, 1), 100)
  const muscle = clean(q.muscle)
  const words = clean(q.search).split(/\s+/).filter(Boolean)
  let list = (library as any[])
  if (muscle) list = list.filter(e => (e.targetMuscles || []).some((m: string) => m.toLowerCase() === muscle))
  if (words.length) list = list.filter(e => words.every(w => String(e.name).toLowerCase().includes(w)))
  const start = Math.max(parseInt(String(q.cursor || '0'), 10) || 0, 0)
  const data = list.slice(start, start + limit).map(e => ({ ...e, gifUrl: `https://static.exercisedb.dev/media/${e.exerciseId}.gif` }))
  const next = start + limit
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return { success: true, meta: { total: list.length, hasNextPage: next < list.length, hasPreviousPage: start > 0, nextCursor: next < list.length ? String(next) : undefined }, data }
})
