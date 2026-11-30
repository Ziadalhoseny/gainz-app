import { useAuth } from '~/stores/auth'
import { usePlan } from '~/stores/plan'
import { useSession } from '~/stores/session'
import { useFavs } from '~/stores/favs'
import { useSync } from '~/composables/useSync'
// After sign-in: load local data, merge the cloud copy, then push changes (debounced).
export default defineNuxtPlugin((nuxt) => {
  nuxt.hook('app:mounted', () => {
    const auth = useAuth(); const sync = useSync()
    let t: any; let live = false; let generation = 0; let dirty = false
    const queue = () => { if (!live) { dirty = true; return } clearTimeout(t); t = setTimeout(() => sync.push(), 1500) }
    watch(() => auth.user?.uid, async (uid) => {
      live = false; dirty = false; clearTimeout(t); const run = ++generation
      if (!uid) return
      usePlan().restore(); useSession().load(); useFavs().load()
      await sync.pull(); if (run !== generation || auth.user?.uid !== uid) return
      await sync.push(); if (run === generation && auth.user?.uid === uid) { live = true; if (dirty) { dirty = false; queue() } }
    }, { immediate: true })
    window.addEventListener('gainz-profile-change',queue)
    watch(() => usePlan().$state, queue, { deep: true })
    watch(() => useSession().history, queue, { deep: true })
    watch(() => useFavs().list, queue, { deep: true })
  })
})
