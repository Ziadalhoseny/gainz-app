import { doc, setDoc, getDoc } from 'firebase/firestore'
// Saves plan, history and favourites to users/{uid}/data/state when signed in. No-op in local mode.
// Failures (offline, rules not live yet) are swallowed: local storage stays the source of truth.
export function useSync() {
  const nuxt = useNuxtApp(); const auth = useAuth()
  const ref_ = () => (nuxt.$fb && auth.user) ? doc((nuxt.$fb as any).db, 'users', auth.user.uid, 'data', 'state') : null
  const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v))
  async function push() {
    const r = ref_(); if (!r) return false
    try {
      await setDoc(r, { plan: plain(usePlan().$state), history: plain(useSession().history), favs: plain(useFavs().list), updatedAt: Date.now() })
      return true
    } catch { return false }
  }
  async function pull() {
    const r = ref_(); if (!r) return false
    try {
      const s = await getDoc(r); if (!s.exists()) return true
      const d = s.data()
      if (d.plan) { usePlan().$patch(d.plan); usePlan().save() }
      const ses = useSession()
      if (Array.isArray(d.history)) {
        const k = (h: any) => `${h.date}|${h.exerciseId}`
        const have = new Set(ses.history.map(k))
        ses.history = [...ses.history, ...d.history.filter((h: any) => !have.has(k(h)))].sort((a: any, b: any) => a.date.localeCompare(b.date))
        ses.persist()
      }
      if (Array.isArray(d.favs)) {
        const fv = useFavs(); const ids = new Set(fv.list.map(f => f.id))
        fv.list = [...fv.list, ...d.favs.filter((f: any) => !ids.has(f.id))]
        if (import.meta.client) localStorage.setItem('gainz_favs_v1', JSON.stringify(fv.list))
      }
      return true
    } catch { return false }
  }
  return { push, pull }
}
