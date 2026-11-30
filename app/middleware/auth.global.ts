export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuth(); const nuxt = useNuxtApp()
  if (!nuxt.$fb) return // local mode: no Firebase configured, no sign-in gate
  if (!auth.ready) { auth.init(); await new Promise<void>(r => { const t = setInterval(() => { if (auth.ready) { clearInterval(t); r() } }, 50) }) }
  if (!auth.user && to.path !== '/sign-in') return navigateTo('/sign-in')
  if (auth.user && to.path === '/sign-in') return navigateTo('/')
})
