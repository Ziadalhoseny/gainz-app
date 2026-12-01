import { usePlan } from '~/stores/plan'
import { accountStorage } from '~/utils/accountStorage'
import { defineStore } from 'pinia'
export interface SetRow { kg: number; reps: number; done: boolean; warmup?: boolean }
export interface LogEntry { date: string; exerciseId: string; name: string; muscle?: string; sets: SetRow[]; duration?: number; note?: string; sessionId?:string; day?:string; rev?:number; del?:boolean }
const KEY = 'gainz_log_v1', TOMB = 'gainz_tombs_v1', DRAFT = 'gainz_draft_v1'
const sane = (v: any, max: number) => Math.max(0, Math.min(max, Number(v) || 0))
export const useSession = defineStore('session', {
  state: () => ({ history: [] as LogEntry[], tombs: {} as Record<string, number>, draft: {} as Record<string, SetRow[]>, started: {} as Record<string, number>, notes: {} as Record<string, string>, cycleId:'',cycleStarted:0 }),
  getters: {
    last: (s) => (id: string) => s.history.filter(h => h.exerciseId === id).sort((a,b)=>b.date.localeCompare(a.date))[0],
    best: (s) => (id: string) => Math.max(0, ...s.history.filter(h => h.exerciseId === id).flatMap(h => h.sets.filter(x => x.done && !x.warmup).map(x => x.kg)))
  },
  actions: {
    load() { if (import.meta.client) { try { this.tombs = JSON.parse(accountStorage.getItem(TOMB) || '{}') } catch { this.tombs = {} }; try { this.history = JSON.parse(accountStorage.getItem(KEY) || '[]') } catch { this.history = [] }; try { const d = JSON.parse(accountStorage.getItem(DRAFT) || '{}'); this.draft = d.draft || {}; this.started = d.started || {}; this.notes = d.notes || {};this.cycleId=d.cycleId||'';this.cycleStarted=d.cycleStarted||0 } catch {} } },
    persist() { if (import.meta.client) { accountStorage.setItem(KEY, JSON.stringify(this.history)); accountStorage.setItem(TOMB, JSON.stringify(this.tombs)) } },
    persistDraft() { if (import.meta.client) accountStorage.setItem(DRAFT, JSON.stringify({ draft:this.draft, started:this.started, notes:this.notes,cycleId:this.cycleId,cycleStarted:this.cycleStarted })) },
    endSession(){this.cycleId='';this.cycleStarted=0;this.persistDraft()},
    discard(id: string) { delete this.draft[id]; delete this.started[id]; delete this.notes[id]; this.persistDraft() },
    rows(id: string) {
      if (!this.draft[id]) {
        const target = (usePlan().activeState?.targets||usePlan().targets)[id] || {sets:3,reps:10,kg:0}
        const l = this.last(id)
        this.draft[id] = l ? l.sets.map(s=>({...s,done:false})) : Array.from({length:target.sets},()=>({kg:target.kg,reps:target.reps,done:false}))
        if(!this.cycleId){this.cycleId=new Date().toISOString();this.cycleStarted=Date.now()};this.started[id] = Date.now(); this.persistDraft()
      }
      return this.draft[id]!
    },
    addSet(id: string) { const r = this.rows(id); const p = r[r.length - 1]; r.push({ kg: p?.kg ?? 0, reps: p?.reps ?? 10, done: false }); this.persistDraft() },
    deleteDraftSet(id: string, i: number) { this.rows(id).splice(i,1); this.persistDraft() },
    editSet(ei: number, si: number, kg: number, reps: number) { const s = this.history[ei]?.sets[si]; if (s) { s.kg = sane(kg,1000); s.reps = sane(reps,1000); this.history[ei]!.rev = Date.now(); this.persist() } },
    deleteSet(ei: number, si: number) { const e = this.history[ei]; if (!e) return; e.sets.splice(si, 1); if (!e.sets.length) { this.tombs[`${e.date}|${e.exerciseId}`] = Date.now(); this.history.splice(ei, 1) } else e.rev = Date.now(); this.persist() },
    finish(id: string, name: string, muscle?: string, day?: string) {
      const sets = this.draft[id] || []
      if (!sets.some(s=>s.done)) return null
      const bestBefore = this.best(id)
      const entry: LogEntry = { rev:Date.now(),sessionId:this.cycleId,date: new Date().toISOString(), exerciseId:id, name, muscle, day:(day||'').slice(0,40),sets:sets.filter(s=>s.done).map(s=>({...s,kg:sane(s.kg,1000),reps:sane(s.reps,1000)})), duration:Math.max(0,Math.round((Date.now()-(this.started[id]||Date.now()))/1000)), note:(this.notes[id]||'').slice(0,500) }
      this.history.push(entry); this.discard(id); this.persist()
      const working = entry.sets.filter(s=>s.done&&!s.warmup)
      const sessionEntries=this.history.filter(h=>h.sessionId===this.cycleId);const allSets=sessionEntries.flatMap(h=>h.sets.filter(s=>s.done&&!s.warmup));
      return { duration:Math.round((Date.now()-this.cycleStarted)/1000), sets:sessionEntries.reduce((n,h)=>n+h.sets.filter(s=>s.done).length,0), volume:allSets.reduce((n,s)=>n+s.kg*s.reps,0), muscle:[...new Set(sessionEntries.map(h=>h.muscle))].join(' · '), pr:Math.max(0,...working.map(s=>s.kg))>bestBefore }
    }
  }
})
