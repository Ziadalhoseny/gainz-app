// Upstream ExerciseDB client: retries rate limits (429) and 5xx with backoff,
// remembers exercise details in memory so repeat views do not hit the API again.
const BASE = 'https://oss.exercisedb.dev/api/v1'
const detailCache = new Map<string, { at: number, value: any }>()
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
export async function exdb(path: string): Promise<any> {
  let last: any
  for (let attempt = 0; attempt < 4; attempt++) {
    try { return await $fetch(BASE + path) } catch (e: any) {
      last = e
      const s = e?.response?.status || e?.statusCode
      if (s && s !== 429 && s < 500) break
      const ra = Number(e?.response?.headers?.get?.('retry-after'))
      await sleep(Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 4000) : 500 * 2 ** attempt)
    }
  }
  const s = last?.response?.status || last?.statusCode
  throw createError({ statusCode: s === 429 ? 503 : (s && s < 500 ? s : 502), statusMessage: s === 429 ? 'Exercise service is busy, try again in a moment' : 'Exercise service unavailable' })
}
export async function exdbDetail(id: string): Promise<any> {
  const hit = detailCache.get(id)
  if (hit && Date.now() - hit.at < 86400000) return hit.value
  const value = await exdb(`/exercises/${encodeURIComponent(id)}`)
  detailCache.set(id, { at: Date.now(), value })
  if (detailCache.size > 3000) detailCache.delete(detailCache.keys().next().value as string)
  return value
}

// GIFs load directly from the provider (static.exercisedb.dev); we never store or re-serve them.
export const localGif = (e: any) => (e && e.exerciseId ? { ...e, gifUrl: `https://static.exercisedb.dev/media/${e.exerciseId}.gif` } : e)
export const localGifs = (r: any) => (r && Array.isArray(r.data) ? { ...r, data: r.data.map(localGif) } : (r && r.data ? { ...r, data: localGif(r.data) } : r))
