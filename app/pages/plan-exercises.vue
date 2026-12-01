<script setup lang="ts">
import { usePlan } from '~/stores/plan'
import { useFavs } from '~/stores/favs'
import { useCatalog } from '~/stores/catalog'
import { MUSCLES } from '~/utils/muscles'
const plan = usePlan(); const cat = useCatalog(); const day = ref(0); const saved = ref(false)
const defOf = (m: string) => MUSCLES.find(x => x.key === m.toLowerCase())
const apiOf = (m: string) => { const d = defOf(m); return d ? d.api : m.toLowerCase() }
const srchOf = (m: string) => defOf(m)?.search || ''
const cur = computed(() => plan.days[day.value])
watchEffect(() => { cur.value?.muscles.forEach(m => cat.load(apiOf(m), srchOf(m))) })
const list = (m: string) => cat.byMuscle[apiOf(m) + '|' + srchOf(m)] || []
const favs=useFavs();onMounted(()=>favs.load());const favouritesOnly=ref(false)
const pickedItems=(m:string)=>list(m).filter(e=>!favouritesOnly.value||favs.has(e.exerciseId)).sort((a,b)=>Number(favs.has(b.exerciseId))-Number(favs.has(a.exerciseId)))
const count = computed(() => plan.days.reduce((n, d) => n + Object.values(d.exercises).reduce((a, l) => a + l.length, 0), 0))
function save() { plan.save(true); saved.value = true; setTimeout(() => navigateTo('/'), 900) }
</script>
<template>
  <PlanLeaveGuard/>
  <div class="page-head flex items-start justify-between">
    <div><div class="text-xs text-[#CDCBCA]">{{ $tr('Step 4 of 4') }}</div><h1 class="text-3xl font-bold">{{ $tr('Pick exercises') }}</h1></div>
    <button class="btn-dark hidden md:block" :disabled="!count" @click="save">{{ $tr('Save and activate') }}</button>
  </div>
  <div class="h-1 bg-[#333] rounded mt-2"><div class="h-1 bg-[#D41514] rounded w-full"/></div>
  <div class="flex gap-2 mt-4"><button class="btn-dark" @click="favouritesOnly=!favouritesOnly">{{ $tr(favouritesOnly ? 'All exercises' : 'Favourites only') }}</button><button class="btn-dark" @click="plan.save(false);saved=true">{{ $tr('Save draft') }}</button></div><p v-if="saved" class="mt-2">{{ $tr('Saved') }}</p><div class="flex gap-2 mt-4 overflow-x-auto"><button v-for="(d, i) in plan.days" :key="i" class="chip rounded-full px-4 py-1.5 text-sm border border-[#333] whitespace-nowrap" :class="day === i ? 'bg-[#D41514] border-[#D41514] font-bold' : 'bg-[#111]'" @click="day = i">{{ $tr(d.name) }}</button></div>
  <div v-if="cat.error" class="card p-4 mt-4">{{ $tr('Could not load exercises.') }} <button class="underline" @click="cat.error = ''">{{ $tr('Dismiss') }}</button></div>
  <div v-if="cur && !cur.muscles.length" class="card p-4 mt-4 text-[#CDCBCA]">{{ $tr('No muscles on this day. Add some in Build plan.') }}</div>
  <section v-for="m in cur?.muscles" :key="m" class="mt-4">
    <h2 class="font-bold mb-2">{{ $tr(m) }} <span class="text-xs text-[#CDCBCA]">{{ cur?.exercises[m]?.length || 0 }} {{ $tr('picked') }}</span></h2>
    <p v-if="favouritesOnly&&!pickedItems(m).length" class="text-[#CDCBCA]">{{ $tr('No favourites for this muscle yet.') }}</p><div v-if="!list(m).length" class="text-sm text-[#CDCBCA]">{{ $tr('Loading...') }}</div>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <button v-for="e in pickedItems(m)" :key="e.exerciseId" class="card p-2 text-start border" :class="cur?.exercises[m]?.includes(e.exerciseId) ? 'border-[#D41514]' : 'border-transparent'" @click="plan.toggleEx(day, m, e.exerciseId)">
        <img :src="e.gifUrl" :alt="e.name" loading="lazy" class="rounded w-full aspect-square object-cover bg-white"><div class="text-sm mt-1 capitalize">{{ e.name }}</div>
      </button>
    </div>
    <details v-if="cur?.exercises[m]?.length" class="card p-4 mt-3"><summary>{{ $tr('Targets and order') }}</summary><div v-for="(id,i) in cur.exercises[m]" :key="id" class="mt-3 border-t border-[#333] pt-3"><b class="capitalize text-sm">{{ list(m).find(e=>e.exerciseId===id)?.name||id }}</b><div class="flex flex-wrap gap-3 mt-2"><label>{{ $tr('Sets') }}<input v-model.number="plan.target(id).sets" type="number" min="1" max="50" class="bg-[#23262d] rounded p-2 w-16 block"></label><label>{{ $tr('Reps') }}<input v-model.number="plan.target(id).reps" type="number" min="1" max="1000" class="bg-[#23262d] rounded p-2 w-16 block"></label><label>{{ $tr('Kg') }}<input v-model.number="plan.target(id).kg" type="number" min="0" max="1000" step="0.5" class="bg-[#23262d] rounded p-2 w-20 block"></label><button @click="plan.moveExercise(day,m,i,-1)">↑</button><button @click="plan.moveExercise(day,m,i,1)">↓</button><button @click="plan.toggleEx(day,m,id)">{{ $tr('Remove') }}</button></div></div><div class="flex gap-4 mt-4"><button @click="plan.moveMuscle(day,cur!.muscles.indexOf(m),-1)">↑ {{ $tr('Muscle') }}</button><button @click="plan.moveMuscle(day,cur!.muscles.indexOf(m),1)">↓ {{ $tr('Muscle') }}</button></div></details>
  </section>
  <button class="btn-dark md:hidden block w-full text-center mt-6 mb-28" :disabled="!count" @click="save">{{ $tr('Save and activate') }}</button>
</template>
