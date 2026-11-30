export default defineCachedEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  return await $fetch(`https://oss.exercisedb.dev/api/v1/exercises/${id}`)
}, { maxAge: 86400, getKey: (e) => e.path })
