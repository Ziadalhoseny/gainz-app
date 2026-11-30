import { defineStore } from 'pinia'
export interface Fav { id: string; name: string; gifUrl: string; muscle?: string; equipment?: string }
const KEY = 'gainz_favs_v1'
export const useFavs = defineStore('favs', {
  state: () => ({ list: [] as Fav[] }),
  getters: { has: (s) => (id: string) => s.list.some(f => f.id === id) },
  actions: {
    load() { if (import.meta.client && location.search.includes('demodata')) { this.list = [['a', 'Bench Press', 'Chest'], ['b', 'Squat', 'Legs'], ['c', 'Lat Pulldown', 'Back'], ['d', 'Overhead Press', 'Shoulders']].map(x => ({ id: x[0]!, name: x[1]!, gifUrl: '', muscle: x[2], equipment: 'Barbell' })); return } if (import.meta.client) { try { this.list = JSON.parse(localStorage.getItem(KEY) || '[]') } catch { this.list = [] } } },
    toggle(f: Fav) { const i = this.list.findIndex(x => x.id === f.id); if (i >= 0) this.list.splice(i, 1); else this.list.push(f); if (import.meta.client) localStorage.setItem(KEY, JSON.stringify(this.list)) }
  }
})
