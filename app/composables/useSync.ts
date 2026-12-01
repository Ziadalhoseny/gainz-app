import { useAuth } from '~/stores/auth'
import { usePlan } from '~/stores/plan'
import { useSession } from '~/stores/session'
import { useFavs } from '~/stores/favs'
import { accountStorage } from '~/utils/accountStorage'
import { doc, setDoc, getDoc, deleteDoc, collection, getDocs, writeBatch, query, where, Timestamp, serverTimestamp } from 'firebase/firestore'
// Saves plan, history and favourites to users/{uid}/data/state when signed in. No-op in local mode.
// Failures (offline, rules not live yet) are swallowed: local storage stays the source of truth.
const MAX_HISTORY = 2000, MAX_FAVS = 500
const str = (v: unknown, n = 120) => typeof v === 'string' ? v.slice(0, n) : ''
const num = (v: unknown, lo: number, hi: number) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0 }
// Keep only known fields with sane types and sizes, for data we write to and read from the cloud.
export const cleanHistory = (l: any): any[] => (Array.isArray(l) ? l : []).slice(-MAX_HISTORY).filter(h => h && typeof h === 'object').map(h => ({
  rev:num(h.rev,0,1e14),del:h.del===true,sessionId:str(h.sessionId,40),day:str(h.day,40),duration:num(h.duration,0,86400),note:str(h.note,500),date: str(h.date, 40), exerciseId: str(h.exerciseId, 40), name: str(h.name), muscle: str(h.muscle, 40),
  sets: (Array.isArray(h.sets) ? h.sets : []).slice(0, 50).map((x: any) => ({ kg: num(x?.kg, 0, 1000), reps: num(x?.reps, 0, 1000), done: !!x?.done, warmup:!!x?.warmup }))
})).filter(h => h.date && h.exerciseId)
export const cleanFavs = (l: any): any[] => (Array.isArray(l) ? l : []).slice(0, MAX_FAVS).filter(f => f && str(f.id, 40)).map(f => ({ id: str(f.id, 40), name: str(f.name), gifUrl: /^https:\/\//.test(str(f.gifUrl, 300)) ? str(f.gifUrl, 300) : '', muscle: str(f.muscle, 40), equipment: str(f.equipment, 40) }))
export const cleanPlan = (p: any) => {
  const days = (Array.isArray(p?.days) ? p.days : []).slice(0, 7).map((d: any) => ({
    name: str(d?.name, 60), muscles: (Array.isArray(d?.muscles) ? d.muscles : []).slice(0, 20).map((m: any) => str(m, 40)),
    exercises: Object.fromEntries(Object.entries(d?.exercises && typeof d.exercises === 'object' ? d.exercises : {}).slice(0, 20).map(([k, v]) => [str(k, 40), (Array.isArray(v) ? v : []).slice(0, 50).map((i: any) => str(i, 40))]))
  }))
  return days.length ? { activeState:p?.activeState&&Array.isArray(p.activeState.days)?{days:p.activeState.days.slice(0,7),period:str(p.activeState.period,10),split:str(p.activeState.split,40),activatedAt:str(p.activeState.activatedAt,40),targets:p.activeState.targets||{}}:null,active:!!p?.active,activatedAt:str(p?.activatedAt,40),targets:Object.fromEntries(Object.entries(p?.targets||{}).slice(0,500).map(([id,t]:[string,any])=>[str(id,40),{sets:num(t?.sets,1,50),reps:num(t?.reps,1,1000),kg:num(t?.kg,0,1000)}])),archives:(Array.isArray(p?.archives)?p.archives:[]).slice(-20).map((a:any)=>({period:str(a.period,10),split:str(a.split,40),days:Array.isArray(a.days)?a.days.slice(0,7):[],activatedAt:str(a.activatedAt,40)})), period: ['day', 'week', 'month'].includes(p?.period) ? p.period : 'month', split: str(p?.split, 40) || 'ppl', days } : null
}
export const cleanProfile=(p:any)=>({onboarded:!!p?.onboarded,name:str(p?.name,100),goal:str(p?.goal,60),height:p?.height?num(p.height,100,250):null,weight:p?.weight?num(p.weight,30,300):null,age:p?.age?num(p.age,13,120):null,photo:typeof p?.photo==='string'&&p.photo.startsWith('data:image/jpeg;base64,')?p.photo.slice(0,200000):''})
export const cleanPrefs=(p:any)=>({rest:num(p?.rest||90,15,600),reminders:!!p?.reminders,gifs:p?.gifs!==false,language:p?.language==='ar'?'ar':'en'})
export const cleanWeights=(p:any)=>(Array.isArray(p)?p:[]).slice(-1000).map((x:any)=>({date:str(x?.date,40),weight:num(x?.weight,30,300)}))
const readLocal=(key:string,fallback:any={})=>{try{return JSON.parse(accountStorage.getItem(key)||JSON.stringify(fallback))}catch{return fallback}}
// Workout history lives in users/{uid}/history/{entry}: one small document per entry, so capacity is unbounded
// and a deleted entry stays as a tiny tombstone document (del: true) that older devices always lose against.
const hid = (h: any) => `${h.date}_${h.exerciseId}`.replace(/[^A-Za-z0-9._-]/g, '-')
const hsig = (h: any) => `${Number(h.rev) || 0}:${h.del ? 'd' : 'l'}`
const HSYNC = 'gainz_hsync_v1', HPULL = 'gainz_hpull_v1'
// Incremental pull: every history write carries sv = server commit time (never a device clock). A device that already did one full
// read asks only for documents with sv newer than the last one it saw, minus an overlap that covers commit ordering. A full read
// is repeated on a fresh device, when local state is missing, and at least every 30 days as a safety net.
const OVERLAP_MS = 60_000, FULL_REFRESH_MS = 30 * 24 * 3600_000
export function useSync() {
  const nuxt = useNuxtApp(); const auth = useAuth()
  const ref_ = () => (nuxt.$fb && auth.user) ? doc((nuxt.$fb as any).db, 'users', auth.user.uid, 'data', 'state') : null
  const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v))
  async function push() {
    const r = ref_(); if (!r) return false
    try {
      await setDoc(r, { plan: cleanPlan(plain(usePlan().$state)), history: [], favs: cleanFavs(plain(useFavs().list)), profile:cleanProfile(readLocal('gainz_profile')),prefs:cleanPrefs(readLocal('gainz_prefs')),weights:cleanWeights(readLocal('gainz_weight_history',[])),updatedAt: Date.now() })
      return await pushHistory()
    } catch { return false }
  }
  async function pushHistory() {
    const db = (nuxt.$fb as any)?.db; const uid = auth.user?.uid; if (!db || !uid) return false
    const ses = useSession(); const synced = readLocal(HSYNC, {}) as Record<string, string>
    const live = cleanHistory(plain(ses.history)).map((h: any) => ({ ...h, rev: Number(h.rev) || 0, del: false }))
    const tombs = Object.entries(plain(ses.tombs)).map(([k, v]) => { const i = k.indexOf('|'); return { date: k.slice(0, i), exerciseId: k.slice(i + 1), name: '', muscle: '', sessionId: '', day: '', duration: 0, note: '', sets: [], rev: Number(v) || 0, del: true } }).filter(h => h.date && h.exerciseId)
    const todo = [...live, ...tombs].filter(h => synced[hid(h)] !== hsig(h))
    for (let i = 0; i < todo.length; i += 400) {
      const chunk = todo.slice(i, i + 400); const batch = writeBatch(db)
      for (const h of chunk) batch.set(doc(db, 'users', uid, 'history', hid(h)), { ...h, sv: serverTimestamp() })
      await batch.commit()
      if (auth.user?.uid !== uid) return false
      for (const h of chunk) synced[hid(h)] = hsig(h)
      accountStorage.setItem(HSYNC, JSON.stringify(synced))
    }
    return true
  }
  async function pull() {
    const r = ref_(); if (!r) return false
    try {
      const s = await getDoc(r); if (!s.exists()) return true
      if (r.path !== ref_()?.path) return false // account changed during request
      const d = s.data()
      if(d.profile && typeof d.profile==='object' && !accountStorage.getItem('gainz_profile'))accountStorage.setItem('gainz_profile',JSON.stringify(cleanProfile(d.profile)))
      if(d.prefs && typeof d.prefs==='object' && !accountStorage.getItem('gainz_prefs')){const cp=cleanPrefs(d.prefs);accountStorage.setItem('gainz_prefs',JSON.stringify(cp));try{const i18n=useNuxtApp().$i18n as any;if(i18n.locale.value!==cp.language)i18n.setLocale(cp.language)}catch{}}
      try{const lp=JSON.parse(accountStorage.getItem('gainz_prefs')||'{}').language;if(lp==='en'||lp==='ar'){const i18n=useNuxtApp().$i18n as any;if(i18n.locale.value!==lp)i18n.setLocale(lp)}}catch{}
      if(Array.isArray(d.weights))accountStorage.setItem('gainz_weight_history',JSON.stringify(cleanWeights(d.weights)))
      const cp = cleanPlan(d.plan); if (cp) { usePlan().$patch(state=>Object.assign(state,cp)); usePlan().save() }
      const ses = useSession()
      await pullHistory(d.history)
      if (Array.isArray(d.favs)) {
        const fv = useFavs(); const ids = new Set(fv.list.map(f => f.id))
        fv.list = [...fv.list, ...cleanFavs(d.favs).filter((f: any) => !ids.has(f.id))]
        if (import.meta.client) accountStorage.setItem('gainz_favs_v1', JSON.stringify(fv.list))
      }
      return true
    } catch { return false }
  }
  async function pullHistory(legacy: any) {
    const ses = useSession(); const db = (nuxt.$fb as any).db; const uid = auth.user!.uid
    const k = (h: any) => `${h.date}|${h.exerciseId}`
    const synced = readLocal(HSYNC, {}) as Record<string, string>
    const mark = readLocal(HPULL, {}) as { lastSv?: number; fullAt?: number }
    const hasCache = Object.keys(synced).length > 0 && typeof mark.fullAt === 'number' && typeof mark.lastSv === 'number' && Date.now() - mark.fullAt < FULL_REFRESH_MS && mark.fullAt <= Date.now() + 3600_000
    const col = collection(db, 'users', uid, 'history')
    const snap = await getDocs(hasCache ? query(col, where('sv', '>', Timestamp.fromMillis(Math.max(0, mark.lastSv! - OVERLAP_MS)))) : col)
    if (auth.user?.uid !== uid) return
    const cloud: any[] = []
    let maxSv = hasCache ? mark.lastSv! : 0
    snap.forEach((x: any) => { const d = x.data(); const t = d?.sv?.toMillis?.(); if (typeof t === 'number' && t > maxSv) maxSv = t; const h = cleanHistory([d])[0]; if (h) { cloud.push(h) } })
    // newest change per entry wins: edits carry rev, deletions are tombstones. Older state-doc history is merged once (migration).
    const win = new Map<string, { rev: number; e: any | null }>()
    const put = (key: string, rev: number, e: any | null) => { const c = win.get(key); if (!c || rev > c.rev || (rev === c.rev && e === null)) win.set(key, { rev, e }) }
    for (const h of ses.history) put(k(h), Number(h.rev) || 0, h)
    for (const [key, rev] of Object.entries(ses.tombs)) put(key, Number(rev) || 0, null)
    for (const h of [...cleanHistory(legacy), ...cloud]) { const r = Number(h.rev) || 0; if ((h as any).del) put(k(h), r, null); else if (!win.has(k(h)) || r > win.get(k(h))!.rev) put(k(h), r, h) }
    ses.history = [...win.values()].filter(w => w.e).map(w => { const e = { ...w.e }; if (!e.rev) delete e.rev; delete e.del; return e }).sort((a: any, b: any) => a.date.localeCompare(b.date))
    const tombs: Record<string, number> = {}
    for (const [key, w] of win) if (!w.e) tombs[key] = w.rev
    ses.tombs = tombs
    for (const h of cloud) { const w = win.get(k(h)); if (w && w.rev === (Number(h.rev) || 0) && !!h.del === !w.e) synced[hid(h)] = hsig(h) }
    accountStorage.setItem(HSYNC, JSON.stringify(synced))
    accountStorage.setItem(HPULL, JSON.stringify({ lastSv: maxSv, fullAt: hasCache ? mark.fullAt : Date.now() }))
    ses.persist()
  }
  return { push, pull }
}

// Delete everything stored for the signed-in user in Firestore (users/{uid}/data/state).
export async function deleteCloudData() {
  const nuxt = useNuxtApp(); const auth = useAuth()
  if (!nuxt.$fb || !auth.user) return true
  try {
    const db = (nuxt.$fb as any).db; const uid = auth.user.uid
    const snap = await getDocs(collection(db, 'users', uid, 'history')); const ds = snap.docs
    for (let i = 0; i < ds.length; i += 400) { const batch = writeBatch(db); ds.slice(i, i + 400).forEach((x: any) => batch.delete(x.ref)); await batch.commit() }
    await deleteDoc(doc(db, 'users', uid, 'data', 'state')); return true
  } catch { return false }
}
