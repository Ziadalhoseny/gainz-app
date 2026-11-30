import { defineStore } from 'pinia'
export interface SetRow { kg: number; reps: number; done: boolean }
export interface LogEntry { date: string; exerciseId: string; name: string; muscle?: string; sets: SetRow[] }
const KEY = 'gainz_log_v1'
export const useSession = defineStore('session', {
  state: () => ({ history: [] as LogEntry[], draft: {} as Record<string, SetRow[]> }),
  getters: {
    last: (s) => (id: string) => [...s.history].reverse().find(h => h.exerciseId === id),
    best: (s) => (id: string) => Math.max(0, ...s.history.filter(h => h.exerciseId === id).flatMap(h => h.sets.filter(x => x.done).map(x => x.kg)))
  },
  actions: {
    load() { if (import.meta.client && location.search.includes('demodata')) { this.history = [{ date: '2026-11-26T10:00:00Z', exerciseId: 'a', name: 'Barbell Row', muscle: 'lats', sets: [{ kg: 60, reps: 10, done: true }, { kg: 60, reps: 10, done: true }, { kg: 65, reps: 8, done: true }] }, { date: '2026-11-28T10:00:00Z', exerciseId: 'b', name: 'Bench Press', muscle: 'pectorals', sets: [{ kg: 70, reps: 8, done: true }, { kg: 70, reps: 8, done: true }, { kg: 72.5, reps: 6, done: true }] }]; return } if (import.meta.client) { try { this.history = JSON.parse(localStorage.getItem(KEY) || '[]') } catch { this.history = [] } } },
    persist() { if (import.meta.client) localStorage.setItem(KEY, JSON.stringify(this.history)) },
    rows(id: string) { const l = this.last(id); return this.draft[id] ??= (l ? l.sets.map(s => ({ kg: s.kg, reps: s.reps, done: false })) : [{ kg: 0, reps: 8, done: false }]) },
    addSet(id: string) { const r = this.rows(id); const p = r[r.length - 1]; r.push({ kg: p?.kg ?? 0, reps: p?.reps ?? 8, done: false }) },
    editSet(ei: number, si: number, kg: number, reps: number) { const s = this.history[ei]?.sets[si]; if (s) { s.kg = kg; s.reps = reps; this.persist() } },
    deleteSet(ei: number, si: number) { const e = this.history[ei]; if (!e) return; e.sets.splice(si, 1); if (!e.sets.length) this.history.splice(ei, 1); this.persist() },
    finish(id: string, name: string, muscle?: string) {
      const sets = (this.draft[id] || []).filter(s => s.done)
      if (!sets.length) return false
      this.history.push({ date: new Date().toISOString(), exerciseId: id, name, muscle, sets: sets.map(s => ({ ...s })) })
      delete this.draft[id]; this.persist(); return true
    }
  }
})
