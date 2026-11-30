import { doc, setDoc, getDoc } from 'firebase/firestore'
// Saves plan and history to users/{uid}/data/state when signed in; no-op in local mode.
export function useSync() {
  const nuxt = useNuxtApp(); const auth = useAuth()
  const ref_ = () => (nuxt.$fb && auth.user) ? doc((nuxt.$fb as any).db, 'users', auth.user.uid, 'data', 'state') : null
  async function push() {
    const r = ref_(); if (!r) return
    await setDoc(r, { plan: JSON.parse(JSON.stringify(usePlan().$state)), history: useSession().history, updatedAt: Date.now() })
  }
  async function pull() {
    const r = ref_(); if (!r) return
    const s = await getDoc(r); if (!s.exists()) return
    const d = s.data(); if (d.plan) usePlan().$patch(d.plan); if (d.history) { useSession().history = d.history; useSession().persist() }
  }
  return { push, pull }
}
