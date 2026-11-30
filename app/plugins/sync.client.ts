// After sign-in: load local data, merge the cloud copy, then push changes (debounced).
export default defineNuxtPlugin((nuxt) => {
  nuxt.hook('app:mounted', () => {
    const auth = useAuth(); const sync = useSync()
    let t: any; let live = false
    const queue = () => { if (!live) return; clearTimeout(t); t = setTimeout(() => sync.push(), 1500) }
    watch(() => auth.user?.uid, async (uid) => {
      live = false
      if (!uid) return
      usePlan().restore(); useSession().load(); useFavs().load()
      await sync.pull(); await sync.push(); live = true
    }, { immediate: true })
    watch(() => usePlan().$state, queue, { deep: true })
    watch(() => useSession().history, queue, { deep: true })
    watch(() => useFavs().list, queue, { deep: true })
  })
})
