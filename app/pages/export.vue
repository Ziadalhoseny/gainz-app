<script setup lang="ts">
import { usePlan } from '~/stores/plan'
import { useSession } from '~/stores/session'
import { useFavs } from '~/stores/favs'
import { accountStorage } from '~/utils/accountStorage'

const { $tr } = useNuxtApp() as any
const ses = useSession(); const favs = useFavs(); const plan = usePlan()
onMounted(() => { ses.load(); favs.load() })
const fmt = ref<'json' | 'csv'>('json'); const last = ref('');onMounted(()=>{last.value=accountStorage.getItem('gainz_export')||''})
const prof = computed(() => { if (!import.meta.client) return {} as any; try { return JSON.parse(accountStorage.getItem('gainz_profile') || '{}') } catch { return {} } })
const rows = computed(() => [
  { k: 'Workout history', v: ses.history.length + ' ' + $tr(ses.history.length === 1 ? 'workout' : 'workouts') },
  { k: 'Plans', v: (plan.active ? 1 : 0) + plan.archives.length + ' ' + $tr((plan.active ? 1 : 0) + plan.archives.length === 1 ? 'plan' : 'plans') },
  { k: 'Favourites', v: favs.list.length + ' ' + $tr(favs.list.length === 1 ? 'exercise' : 'exercises') },
  { k: 'Profile', v: $tr('Name, goal, body stats') }
])
function build() {
  if (fmt.value === 'json') return JSON.stringify({ history: ses.history, plan: plan.$state, favourites: favs.list, profile: prof.value }, null, 2)
  const esc = (s: any) => '"' + String(s ?? '').replace(/"/g, '""') + '"'
  const lines = ['date,exercise,set,reps,kg,completed,warmup']
  for (const h of ses.history as any[]) (h.sets || []).forEach((s: any, i: number) => lines.push([h.date, h.name, i + 1, s.reps, s.kg, s.done, !!s.warmup].map(esc).join(',')))
  return lines.join('\n')
}
function exportFile() {
  const b = new Blob([build()], { type: fmt.value === 'json' ? 'application/json' : 'text/csv' }); const u = URL.createObjectURL(b)
  const l = document.createElement('a'); l.href = u; l.download = 'gainz-export-' + new Date().toLocaleDateString('en-CA') + '.' + fmt.value; l.click(); URL.revokeObjectURL(u)
  const d = new Date(); last.value = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });accountStorage.setItem('gainz_export',last.value)
}
</script>
<template>
  <NuxtLink to="/settings" class="btn-dark inline-block text-sm !py-2 !px-4 border-[#CDCBCA]/60">{{ $tr('‹ Settings') }}</NuxtLink>
  <h1 class="text-3xl md:text-4xl font-extrabold">{{ $tr('Export your data') }}</h1>
  <div class="md:grid md:grid-cols-2 gap-4 mt-4 md:items-start">
    <div class="card bg-[#111] p-4">
      <b>{{ $tr('What is included') }}</b>
      <div v-for="r in rows" :key="r.k" class="flex justify-between text-sm py-2.5 border-b border-[#2a2a2a] last:border-0"><span class="text-[#CDCBCA]">{{ $tr(r.k) }}</span><b>{{ r.v }}</b></div>
    </div>
    <div class="export-format card bg-[#111] p-4 mt-4 md:mt-0">
      <b>{{ $tr('Format') }}</b>
      <div class="flex gap-2 mt-3"><button class="chip rounded-full px-4 py-1.5 text-sm" :class="fmt === 'json' ? 'bg-[#D41514] font-bold' : 'border border-[#444]'" @click="fmt = 'json'">JSON</button><button class="chip rounded-full px-4 py-1.5 text-sm" :class="fmt === 'csv' ? 'bg-[#D41514] font-bold' : 'border border-[#444]'" @click="fmt = 'csv'">CSV</button></div>
      <p v-if="fmt==='csv'" class="text-sm text-[#CDCBCA] mt-3">{{ $tr('CSV includes workout sets only. Choose JSON for a full backup.') }}</p><p class="text-sm text-[#CDCBCA]/80 mt-3">{{ $tr('Your file is saved to this device. Use it as a backup or to move to a new phone.') }}</p>
      <button class="btn-dark w-full mt-4 border border-[#CDCBCA]/60 !py-3" @click="exportFile">{{ $tr('Export file') }}</button>
      <p v-if="last" class="text-xs text-[#CDCBCA]/80 text-center mt-3">{{ $tr('Last export') }}: {{ last }}</p>
    </div>
  </div>
</template>

<style scoped>
@media(min-width:768px){.card{padding:28px}.card .py-2\.5{padding-block:14px}}
@media(max-width:767px){.export-format{background:none;border:0;padding:0}.export-format>b,.export-format>div{display:block;background:#111;border:1px solid #262626;padding:16px}.export-format>b{border-radius:16px 16px 0 0;border-bottom:0;padding-bottom:0}.export-format>div{border-radius:0 0 16px 16px;margin-top:0;border-top:0;display:flex}.export-format>p{margin-inline:4px}}
</style>
