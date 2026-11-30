export default defineCachedEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || ''
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) throw createError({ statusCode: 400, statusMessage: 'Bad exercise id' })
  return await $fetch(`https://oss.exercisedb.dev/api/v1/exercises/${encodeURIComponent(id)}`)
}, { maxAge: 86400, getKey: (e) => e.path })
