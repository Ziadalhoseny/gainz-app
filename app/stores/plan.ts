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
    removeMuscle(i: number, m: string) { const d = this.days[i]; if (d) d.muscles = d.muscles.filter(x => x !== m) }
  }
})
