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
    load() { if (import.meta.client && location.search.includes('demodata')) { const D = (n: number) => new Date(Date.now() - n * 864e5).toISOString(); const bs = (kg: number) => [1, 2, 3, 4].map(() => ({ kg, reps: 8, done: true })); this.history = [{ date: D(35), exerciseId: 'b', name: 'Bench Press', muscle: 'pectorals', sets: bs(50) }, { date: D(28), exerciseId: 'b', name: 'Bench Press', muscle: 'pectorals', sets: bs(55) }, { date: D(21), exerciseId: 'b', name: 'Bench Press', muscle: 'pectorals', sets: bs(60) }, { date: D(14), exerciseId: 'b', name: 'Bench Press', muscle: 'pectorals', sets: bs(60) }, { date: D(7), exerciseId: 'b', name: 'Bench Press', muscle: 'pectorals', sets: bs(65) }, { date: D(1), exerciseId: 'b', name: 'Bench Press', muscle: 'pectorals', sets: bs(70) }, { date: D(2), exerciseId: 'c', name: 'Squat', muscle: 'quads', sets: bs(80) }, { date: D(3), exerciseId: 'd', name: 'Deadlift', muscle: 'glutes', sets: bs(100) }]; return } if (import.meta.client) { try { this.history = JSON.parse(localStorage.getItem(KEY) || '[]') } catch { this.history = [] } } },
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
