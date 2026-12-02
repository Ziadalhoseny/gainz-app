import library from '../../data/exercises.json'
export default defineEventHandler((event) => {
  const id = getRouterParam(event, 'id') || ''
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) throw createError({ statusCode: 400, statusMessage: 'Bad exercise id' })
  const e = (library as any[]).find(x => x.exerciseId === id)
  if (!e) throw createError({ statusCode: 404, statusMessage: 'Exercise not found' })
  setHeader(event, 'Cache-Control', 'public, max-age=86400')
  return { success: true, data: { ...e, gifUrl: `https://static.exercisedb.dev/media/${e.exerciseId}.gif` } }
})
