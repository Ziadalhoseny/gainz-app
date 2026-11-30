const BASE = 'https://oss.exercisedb.dev/api/v1'
const clean = (v: unknown, max = 60) => String(v ?? '').slice(0, max).replace(/[^\p{L}\p{N} \-_.,'()]/gu, '')
export default defineCachedEventHandler(async (event) => {
  const q = getQuery(event)
  const params = new URLSearchParams()
  const limit = Math.min(Math.max(parseInt(String(q.limit || '24'), 10) || 24, 1), 100)
  params.set('limit', String(limit))
  if (q.cursor) params.set('cursor', clean(q.cursor, 200))
  if (q.muscle) params.set('targetMuscles', clean(q.muscle))
  if (q.search) {
    params.set('search', clean(q.search))
    return await $fetch(`${BASE}/exercises/search?${params}`)
  }
  return await $fetch(`${BASE}/exercises?${params}`)
}, { maxAge: 3600, getKey: (e) => e.path })
