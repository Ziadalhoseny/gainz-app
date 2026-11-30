import { accountStorage } from '~/utils/accountStorage'
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore'
// Saves plan, history and favourites to users/{uid}/data/state when signed in. No-op in local mode.
// Failures (offline, rules not live yet) are swallowed: local storage stays the source of truth.
const MAX_HISTORY = 2000, MAX_FAVS = 500
const str = (v: unknown, n = 120) => typeof v === 'string' ? v.slice(0, n) : ''
const num = (v: unknown, lo: number, hi: number) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0 }
// Keep only known fields with sane types and sizes, for data we write to and read from the cloud.
export const cleanHistory = (l: any): any[] => (Array.isArray(l) ? l : []).slice(-MAX_HISTORY).filter(h => h && typeof h === 'object').map(h => ({
  date: str(h.date, 40), exerciseId: str(h.exerciseId, 40), name: str(h.name), muscle: str(h.muscle, 40),
  sets: (Array.isArray(h.sets) ? h.sets : []).slice(0, 50).map((x: any) => ({ kg: num(x?.kg, 0, 1000), reps: num(x?.reps, 0, 1000), done: !!x?.done }))
})).filter(h => h.date && h.exerciseId)
export const cleanFavs = (l: any): any[] => (Array.isArray(l) ? l : []).slice(0, MAX_FAVS).filter(f => f && str(f.id, 40)).map(f => ({ id: str(f.id, 40), name: str(f.name), gifUrl: /^https:\/\//.test(str(f.gifUrl, 300)) ? str(f.gifUrl, 300) : '', muscle: str(f.muscle, 40), equipment: str(f.equipment, 40) }))
export const cleanPlan = (p: any) => {
  const days = (Array.isArray(p?.days) ? p.days : []).slice(0, 7).map((d: any) => ({
    name: str(d?.name, 60), muscles: (Array.isArray(d?.muscles) ? d.muscles : []).slice(0, 20).map((m: any) => str(m, 40)),
    exercises: Object.fromEntries(Object.entries(d?.exercises && typeof d.exercises === 'object' ? d.exercises : {}).slice(0, 20).map(([k, v]) => [str(k, 40), (Array.isArray(v) ? v : []).slice(0, 50).map((i: any) => str(i, 40))]))
  }))
  return days.length ? { period: ['day', 'week', 'month'].includes(p?.period) ? p.period : 'month', split: str(p?.split, 40) || 'ppl', days } : null
}
export function useSync() {
  const nuxt = useNuxtApp(); const auth = useAuth()
  const ref_ = () => (nuxt.$fb && auth.user) ? doc((nuxt.$fb as any).db, 'users', auth.user.uid, 'data', 'state') : null
  const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v))
  async function push() {
    const r = ref_(); if (!r) return false
    try {
      await setDoc(r, { plan: cleanPlan(plain(usePlan().$state)), history: cleanHistory(plain(useSession().history)), favs: cleanFavs(plain(useFavs().list)), updatedAt: Date.now() })
      return true
    } catch { return false }
  }
  async function pull() {
    const r = ref_(); if (!r) return false
    try {
      const s = await getDoc(r); if (!s.exists()) return true
      if (r.path !== ref_()?.path) return false // account changed during request
      const d = s.data()
      const cp = cleanPlan(d.plan); if (cp) { usePlan().$patch(cp); usePlan().save() }
      const ses = useSession()
      if (Array.isArray(d.history)) { const rh = cleanHistory(d.history)
        const k = (h: any) => `${h.date}|${h.exerciseId}`
        const have = new Set(ses.history.map(k))
        ses.history = [...ses.history, ...rh.filter((h: any) => !have.has(k(h)))].sort((a: any, b: any) => a.date.localeCompare(b.date))
        ses.persist()
      }
      if (Array.isArray(d.favs)) {
        const fv = useFavs(); const ids = new Set(fv.list.map(f => f.id))
        fv.list = [...fv.list, ...cleanFavs(d.favs).filter((f: any) => !ids.has(f.id))]
        if (import.meta.client) accountStorage.setItem('gainz_favs_v1', JSON.stringify(fv.list))
      }
      return true
    } catch { return false }
  }
  return { push, pull }
}

// Delete everything stored for the signed-in user in Firestore (users/{uid}/data/state).
export async function deleteCloudData() {
  const nuxt = useNuxtApp(); const auth = useAuth()
  if (!nuxt.$fb || !auth.user) return true
  try { await deleteDoc(doc((nuxt.$fb as any).db, 'users', auth.user.uid, 'data', 'state')); return true } catch { return false }
}
