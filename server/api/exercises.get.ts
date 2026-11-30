const BASE = 'https://oss.exercisedb.dev/api/v1'
export default defineCachedEventHandler(async (event) => {
  const q = getQuery(event)
  const params = new URLSearchParams()
  params.set('limit', String(q.limit || 24))
  if (q.cursor) params.set('cursor', String(q.cursor))
  if (q.muscle) params.set('targetMuscles', String(q.muscle))
  if (q.search) {
    params.set('search', String(q.search))
    return await $fetch(`${BASE}/exercises/search?${params}`)
  }
  return await $fetch(`${BASE}/exercises?${params}`)
}, { maxAge: 3600, getKey: (e) => e.path })
