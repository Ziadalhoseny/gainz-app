import { accountStorage } from '~/utils/accountStorage'
import { defineStore } from 'pinia'
import { PRESETS } from '~/utils/presets'
export interface Day { name: string; muscles: string[]; exercises: Record<string, string[]> }
const mk = (id: string): Day[] => PRESETS.find(p => p.id === id)!.layout.map(d => ({ name: d.name, muscles: [...d.muscles], exercises: {} }))
export const usePlan = defineStore('plan', {
  state: () => ({ period: 'month' as 'day' | 'week' | 'month', split: 'ppl', days: mk('ppl') }),
  actions: {
    setSplit(id: string) { this.split = id; this.days = mk(id) },
    setCount(n: number) {
      while (this.days.length < n) this.days.push({ name: 'Day ' + (this.days.length + 1), muscles: [], exercises: {} })
      this.days.length = Math.max(1, Math.min(7, n))
    },
    addMuscle(i: number, m: string) { const d = this.days[i]; if (d && !d.muscles.includes(m)) d.muscles.push(m) },
    toggleEx(i: number, m: string, id: string) { const d = this.days[i]; if (!d) return; const l = d.exercises[m] ||= []; const k = l.indexOf(id); if (k >= 0) l.splice(k, 1); else l.push(id); },
    save() { if (import.meta.client) accountStorage.setItem('gainz.plan', JSON.stringify({ period: this.period, split: this.split, days: this.days, active: true })) },
    restore() { if (import.meta.client) { try { const r = JSON.parse(accountStorage.getItem('gainz.plan') || 'null'); if (r) { this.period = r.period; this.split = r.split; this.days = r.days } } catch {} } },
    removeMuscle(i: number, m: string) { const d = this.days[i]; if (d) d.muscles = d.muscles.filter(x => x !== m) }
  }
})
