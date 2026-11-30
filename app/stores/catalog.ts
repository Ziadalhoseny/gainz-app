import { defineStore } from 'pinia'
import type { Exercise } from '../../shared/types/exercise'
export const useCatalog = defineStore('catalog', {
  state: () => ({ byMuscle: {} as Record<string, Exercise[]>, total: {} as Record<string, number>, loading: false, error: '' }),
  actions: {
    async load(apiMuscle: string, search = '') {
      const key = apiMuscle + '|' + search
      if (this.byMuscle[key]) return
      this.loading = true; this.error = ''
      try {
        const r: any = await $fetch('/api/exercises', { query: { muscle: apiMuscle, search: search || undefined, limit: 24 } })
        this.byMuscle[key] = r.data
        this.total[key] = r.meta?.total ?? r.data.length
      } catch (e) { this.error = 'load-failed' } finally { this.loading = false }
    }
  }
})
