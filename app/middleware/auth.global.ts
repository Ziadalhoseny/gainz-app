import { useAuth } from '~/stores/auth'
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuth(); const nuxt = useNuxtApp()
  if (!nuxt.$fb) return // local mode: no Firebase configured, no sign-in gate
  const gate = async () => {
    if (!auth.ready) { auth.init(); await new Promise<void>(r => { const t = setInterval(() => { if (auth.ready) { clearInterval(t); r() } }, 50) }) }
    const path = to.path
    if (!auth.user && !['/sign-in','/terms','/privacy','/licenses'].includes(path)) {sessionStorage.setItem('gainz_return',to.fullPath);return '/sign-in'}
    if (auth.user && path === '/sign-in') return '/'
    return null
  }
  // First load: let the server HTML hydrate unchanged, then redirect (avoids a hydration mismatch).
  if (nuxt.isHydrating) { nuxt.hook('app:mounted', async () => { const r = await gate(); if (r) await navigateTo(r) }); return }
  const r = await gate(); if (r) return navigateTo(r)
})
