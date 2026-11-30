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
    // Search returns only id/name/GIF. Load details before muscle/equipment
    // filters are used; otherwise every non-All filter silently hides results.
    const result: any = await $fetch(`${BASE}/exercises/search?${params}`)
    const summaries = Array.isArray(result.data) ? result.data : []
    const details: any[] = []
    for (let i = 0; i < summaries.length; i += 6) {
      details.push(...await Promise.all(summaries.slice(i, i + 6).map(async (item: any) => {
        const detail: any = await $fetch(`${BASE}/exercises/${encodeURIComponent(item.exerciseId)}`)
        return { ...item, ...detail.data }
      })))
    }
    return { ...result, data: details }
  }
  return await $fetch(`${BASE}/exercises?${params}`)
}, { maxAge: 3600, getKey: (e) => e.path })
