import { defineStore } from 'pinia'
import type { Exercise } from '../../shared/types/exercise'
export const useCatalog = defineStore('catalog', {
  state: () => ({ byMuscle: {} as Record<string, Exercise[]>, total: {} as Record<string, number>, loading: false, error: '' }),
  actions: {
    async load(apiMuscle: string, search = '') {
      const key = apiMuscle + '|' + search
      if (this.byMuscle[key]) return
      this.loading = true; this.error = ''
      const gz = useState<number>('gz-loading', () => 0); gz.value++
      try {
        const r: any = await $fetch('/api/exercises', { query: { muscle: apiMuscle, search: search || undefined, limit: 24 } })
        this.byMuscle[key] = r.data
        this.total[key] = r.meta?.total ?? r.data.length
      } catch (e) { this.error = 'load-failed' } finally { this.loading = false; gz.value-- }
    },
    // Full per-muscle list for the equipment-grouped sections (pages through the API, 100 at a time).
    async loadAll(apiMuscle: string, search = '') {
      const key = apiMuscle + '|' + search + '|all'
      if (this.byMuscle[key]) return
      this.loading = true; this.error = ''
      const gz = useState<number>('gz-loading', () => 0); gz.value++
      try {
        let cursor: string | undefined; const all: Exercise[] = []
        for (let page = 0; page < 6; page++) {
          const r: any = await $fetch('/api/exercises', { query: { muscle: apiMuscle, search: search || undefined, limit: 100, cursor } })
          all.push(...(r.data || []))
          this.total[key] = r.meta?.total ?? all.length
          if (r.meta?.hasNextPage && r.meta?.nextCursor) cursor = r.meta.nextCursor; else break
        }
        this.byMuscle[key] = all
      } catch (e) { this.error = 'load-failed' } finally { this.loading = false; gz.value-- }
    }
  }
})
