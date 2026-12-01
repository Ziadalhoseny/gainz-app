<script setup lang="ts">
import { useSession } from '~/stores/session'
const ses = useSession(); onMounted(() => ses.load())
const chips = ['All', 'Chest', 'Back', 'Legs']
const f = ref('All'); const shown = ref(10)
const legs = ['quads', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors']
const match = (m?: string) => f.value === 'All' || (f.value === 'Chest' && /pect/.test(m || '')) || (f.value === 'Back' && /lat|trap|spine|back/.test(m || '')) || (f.value === 'Legs' && legs.includes((m || '').toLowerCase()))
const rows = computed(() => ses.history.map((h, i) => ({ h, i })).sort((a,b) => new Date(b.h.date).getTime()-new Date(a.h.date).getTime()).filter(r => match(r.h.muscle)))
const open = ref<string>(''); const kg = ref(0); const reps = ref(0)
const key = (i: number, j: number) => i + ':' + j
function edit(i: number, j: number) { const s = ses.history[i]!.sets[j]!; kg.value = s.kg; reps.value = s.reps; open.value = key(i, j) }
function saveEdit(i: number, j: number) { ses.editSet(i, j, Math.max(0, Number(kg.value) || 0), Math.max(1, Number(reps.value) || 1)); open.value = '' }
function del(i: number, j: number) { ses.deleteSet(i, j); open.value = '' }
const dayOf = (m?: string) => /pect|delt|tric/.test(m || '') ? 'Push day' : /lat|trap|spine|bicep|back/.test(m || '') ? 'Pull day' : /quad|ham|glute|calf|abduct|adduct/.test(m || '') ? 'Legs day' : ''
const cur = computed(() => { if (!open.value) return null; const [i, j] = open.value.split(':').map(Number); const h = ses.history[i!]; return h ? { i: i!, j: j!, h } : null })
const { locale } = useI18n()
const d = (iso: string) => new Date(iso).toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en', { month: 'short', day: 'numeric' })
</script>
<template>
  <div class="page-head md:flex md:items-start md:justify-between max-md:-mt-4">
    <div>
      <h1 class="text-3xl md:text-4xl font-extrabold">{{ $tr('Workout history') }}</h1>
      <p class="text-sm text-[#CDCBCA] mt-1">{{ $tr('Tap a set to edit or delete it') }}</p>
    </div>
    <div class="flex gap-2 mt-3 md:mt-0 overflow-x-auto"><button v-for="c in chips" :key="c" class="chip rounded-full px-4 py-1.5 text-sm border border-[#222]" :class="f === c ? 'bg-[#D41514] border-[#D41514] font-bold shadow-[0_0_12px_rgba(212,21,20,.6)]' : 'bg-[#0b0b0b]'" @click="f = c; shown = 10">{{ $tr(c) }}</button></div>
  </div>
  <p v-if="!rows.length" class="mt-4 text-[#CDCBCA]">{{ $tr(ses.history.length ? 'Nothing logged for this muscle yet.' : 'Nothing logged yet. Finish a set on any exercise and it appears here.') }}</p>
  <div class="mt-4 md:grid md:grid-cols-[1.3fr_1fr] gap-3 items-start">
   <div class="space-y-3">
    <div v-for="{ h, i } in rows.slice(0, shown)" :key="i" class="md:card md:p-5 md:bg-[#121212] mb-4 md:mb-0">
      <div class="flex justify-between items-center"><div><b class="capitalize md:text-lg">{{ h.name }}</b><div class="text-xs text-[#CDCBCA]">{{ d(h.date) }}<template v-if="h.day || dayOf(h.muscle)"> · {{ h.day ? $tr(h.day) : $tr(dayOf(h.muscle)) }}</template></div></div><span class="rounded-full bg-[#D41514] px-3 py-1 text-xs font-bold shadow-[0_0_12px_rgba(212,21,20,.6)]">{{ h.sets.length }} {{ $tr(h.sets.length === 1 ? 'set' : 'sets') }}</span></div>
      <div v-for="(s, j) in h.sets" :key="j" class="mt-2">
        <button class="w-full grid grid-cols-[1fr_auto_1fr] items-center rounded-full md:rounded-lg bg-[#080808] md:bg-[#23262d] border px-4 py-2.5 text-sm transition hover:border-[#D41514]/60" :class="open === key(i, j) ? 'border-[#D41514]' : 'border-[#222] md:border-transparent'" @click="open === key(i, j) ? open = '' : edit(i, j)"><span class="text-start">{{ $tr('Set') }} {{ j + 1 }}</span><b>{{ s.reps }} × {{ s.kg }} {{ $tr('kg') }}</b><span class="text-end text-xs text-[#CDCBCA]">{{ $tr('Edit ·') }} <span class="text-[#D41514]"><span class="md:hidden">{{ $tr('Del') }}</span><span class="max-md:hidden">{{ $tr('Delete') }}</span></span></span></button>

      </div>
        <div v-if="cur && cur.i === i" class="md:hidden card bg-[#121212] p-4 mt-2">
          <b>{{ $tr('Edit set') }} {{ cur!.j + 1 }}</b>
          <div class="grid grid-cols-2 gap-3 mt-2">
            <label class="text-xs text-[#CDCBCA]">{{ $tr('Reps') }}<input v-model="reps" type="number" min="1" class="mt-1 w-full rounded-lg bg-[#23262d] px-3 py-2.5 text-white text-center text-base"></label>
            <label class="text-xs text-[#CDCBCA]">{{ $tr('Kg') }}<input v-model="kg" type="number" min="0" step="0.5" class="mt-1 w-full rounded-lg bg-[#23262d] px-3 py-2.5 text-white text-center text-base"></label>
          </div>
          <button class="btn-dark w-full mt-3 !border-[#CDCBCA]" @click="saveEdit(i, cur!.j)">{{ $tr('Save changes') }}</button>
          <button class="btn-dark w-full mt-2 !border-[#D41514] !text-[#D41514]" @click="del(i, cur!.j)">{{ $tr('Delete set') }}</button>
        </div>
    </div>
   </div>
   <div v-if="cur" class="max-md:hidden card bg-[#121212] p-4 sticky top-4">
      <b>{{ $tr('Edit set') }}</b><div class="text-xs text-[#CDCBCA] mt-0.5">{{ cur.h.name }} · {{ d(cur.h.date) }} · {{ $tr('Set') }} {{ cur.j + 1 }}</div>
      <div class="grid grid-cols-2 gap-3 mt-3">
        <label class="text-xs text-[#CDCBCA]">{{ $tr('Reps') }}<input v-model="reps" type="number" min="1" class="mt-1 w-full rounded-lg bg-[#23262d] px-3 py-2.5 text-white text-base"></label>
        <label class="text-xs text-[#CDCBCA]">{{ $tr('Kg') }}<input v-model="kg" type="number" min="0" step="0.5" class="mt-1 w-full rounded-lg bg-[#23262d] px-3 py-2.5 text-white text-base"></label>
      </div>
      <button class="btn-dark w-full mt-3 !border-[#CDCBCA]" @click="saveEdit(cur.i, cur.j)">{{ $tr('Save changes') }}</button>
      <button class="btn-dark w-full mt-2 !border-[#D41514] !text-[#D41514]" @click="del(cur.i, cur.j)">{{ $tr('Delete set') }}</button>
   </div>
  </div>
  <button v-if="rows.length > shown" class="btn-dark block mx-auto mt-4" @click="shown += 10">{{ $tr('Load more') }}</button>
</template>
