<script setup lang="ts">
import { MUSCLES } from '~/utils/muscles'
const plan = usePlan(); const cat = useCatalog(); const day = ref(0); const saved = ref(false)
const defOf = (m: string) => MUSCLES.find(x => x.key === m.toLowerCase())
const apiOf = (m: string) => { const d = defOf(m); return d ? d.api : m.toLowerCase() }
const srchOf = (m: string) => defOf(m)?.search || ''
const cur = computed(() => plan.days[day.value])
watchEffect(() => { cur.value?.muscles.forEach(m => cat.load(apiOf(m), srchOf(m))) })
const list = (m: string) => cat.byMuscle[apiOf(m) + '|' + srchOf(m)] || []
const count = computed(() => plan.days.reduce((n, d) => n + Object.values(d.exercises).reduce((a, l) => a + l.length, 0), 0))
function save() { plan.save(); saved.value = true; setTimeout(() => navigateTo('/'), 900) }
</script>
<template>
  <div class="flex items-start justify-between">
    <div><div class="text-xs text-[#CDCBCA]">{{ $tr('Step 4 of 4') }}</div><h1 class="text-3xl font-bold">{{ $tr('Pick exercises') }}</h1></div>
    <button class="btn-dark hidden md:block" :disabled="!count" @click="save">{{ $tr('Save and activate') }}</button>
  </div>
  <div class="h-1 bg-[#333] rounded mt-2"><div class="h-1 bg-[#D41514] rounded w-full"/></div>
  <div class="flex gap-2 mt-4 overflow-x-auto"><button v-for="(d, i) in plan.days" :key="i" class="rounded-full px-4 py-1.5 text-sm border border-[#333] whitespace-nowrap" :class="day === i ? 'bg-[#D41514] border-[#D41514] font-bold' : 'bg-[#111]'" @click="day = i">{{ $tr(d.name) }}</button></div>
  <div v-if="cat.error" class="card p-4 mt-4">{{ $tr('Could not load exercises.') }} <button class="underline" @click="cat.error = ''">{{ $tr('Dismiss') }}</button></div>
  <div v-if="cur && !cur.muscles.length" class="card p-4 mt-4 text-[#CDCBCA]">{{ $tr('No muscles on this day. Add some in Build plan.') }}</div>
  <section v-for="m in cur?.muscles" :key="m" class="mt-4">
    <h2 class="font-bold mb-2">{{ $tr(m) }} <span class="text-xs text-[#CDCBCA]">{{ cur?.exercises[m]?.length || 0 }} {{ $tr('picked') }}</span></h2>
    <div v-if="!list(m).length" class="text-sm text-[#CDCBCA]">{{ $tr('Loading...') }}</div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <button v-for="e in list(m)" :key="e.exerciseId" class="card p-2 text-start border" :class="cur?.exercises[m]?.includes(e.exerciseId) ? 'border-[#D41514]' : 'border-transparent'" @click="plan.toggleEx(day, m, e.exerciseId)">
        <img :src="e.gifUrl" :alt="e.name" loading="lazy" class="rounded w-full aspect-square object-cover bg-white"><div class="text-sm mt-1 capitalize">{{ e.name }}</div>
      </button>
    </div>
  </section>
  <button class="btn-dark md:hidden block w-full text-center mt-6 mb-28" :disabled="!count" @click="save">{{ $tr('Save and activate') }}</button>
</template>
