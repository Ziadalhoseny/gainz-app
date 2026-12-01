<script setup lang="ts">
import { usePlan } from '~/stores/plan'
import { useFavs } from '~/stores/favs'
import { useCatalog } from '~/stores/catalog'
import { MUSCLES } from '~/utils/muscles'
import { groupByEquipment } from '~/utils/equipment'
const plan = usePlan(); const cat = useCatalog(); const day = ref(0); const saved = ref(false)
const defOf = (m: string) => MUSCLES.find(x => x.key === m.toLowerCase())
const apiOf = (m: string) => { const d = defOf(m); return d ? d.api : m.toLowerCase() }
const srchOf = (m: string) => defOf(m)?.search || ''
const cur = computed(() => plan.days[day.value])
watchEffect(() => { cur.value?.muscles.forEach(m => cat.loadAll(apiOf(m), srchOf(m))) })
const list = (m: string) => cat.byMuscle[apiOf(m) + '|' + srchOf(m) + '|all'] || []
const favs=useFavs();onMounted(()=>favs.load());const favouritesOnly=ref(false)
const pickedItems=(m:string)=>list(m).filter(e=>!favouritesOnly.value||favs.has(e.exerciseId)).sort((a,b)=>Number(favs.has(b.exerciseId))-Number(favs.has(a.exerciseId)))
const groupsOf=(m:string)=>groupByEquipment(pickedItems(m))
const count = computed(() => plan.days.reduce((n, d) => n + Object.values(d.exercises).reduce((a, l) => a + l.length, 0), 0))
const pickedCount=(m:string)=>cur.value?.exercises[m]?.length||0
const isPicked=(m:string,id:string)=>!!cur.value?.exercises[m]?.includes(id)
// Muscle rows tap to expand/collapse; equipment sections inside are collapsed by default.
const openM=ref<string|null>(null);const openEq=ref<Record<string,string|null>>({})
const toggleMuscle=(m:string)=>{openM.value=openM.value===m?null:m}
const toggleEq=(m:string,g:string)=>{openEq.value={...openEq.value,[m]:openEq.value[m]===g?null:g}}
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
  <section v-for="m in cur?.muscles" :key="m" class="mt-3">
    <button type="button" class="muscle-row" :class="pickedCount(m) ? 'muscle-row-sel' : 'muscle-row-plain'" @click="toggleMuscle(m)">
      <span class="flex items-center">
        <b>{{ $tr(m) }}</b>
        <span class="dbadge" aria-hidden="true"><b>{{ pickedCount(m) }}</b><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M1.5 9.5h2v5h-2zM4 7.5h2v9H4zM18 7.5h2v9h-2zM20.5 9.5h2v5h-2zM6.5 11h11v2h-11z"/></svg></span>
      </span>
      <span class="font-extrabold" :style="openM===m?'color:#D41514':'color:#CDCBCA'">{{ openM===m ? '⌃' : '›' }}</span>
      <span v-if="pickedCount(m)" class="row-check" aria-hidden="true">✓</span>
    </button>
    <div v-if="openM===m" class="pt-1 ps-3">
      <p v-if="favouritesOnly&&!pickedItems(m).length" class="text-[#CDCBCA] mt-2">{{ $tr('No favourites for this muscle yet.') }}</p>
      <p v-if="!list(m).length" class="text-sm text-[#CDCBCA] mt-2">{{ $tr('Loading...') }}</p>
      <div v-for="g in groupsOf(m)" :key="g.name">
        <button type="button" class="eq-row" @click="toggleEq(m,g.name)"><b>{{ $tr(g.name) }}</b><span class="font-extrabold" :style="openEq[m]===g.name?'color:#D41514':'color:#CDCBCA'">{{ openEq[m]===g.name ? '⌃' : '›' }}</span></button>
        <div v-if="openEq[m]===g.name" class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2 mb-1">
          <button v-for="e in g.items" :key="e.exerciseId" type="button" class="pick-card card p-2 text-start border" :class="isPicked(m,e.exerciseId) ? 'pick-card-sel' : 'border-transparent'" @click="plan.toggleEx(day, m, e.exerciseId)">
            <span v-if="isPicked(m,e.exerciseId)" class="card-check" aria-hidden="true">✓</span>
            <img :src="e.gifUrl" :alt="e.name" loading="lazy" class="rounded w-full aspect-square object-cover bg-white"><div class="text-sm mt-1 capitalize">{{ e.name }}</div>
          </button>
        </div>
      </div>
      <details v-if="cur?.exercises[m]?.length" class="card p-4 mt-3"><summary>{{ $tr('Targets and order') }}</summary><div v-for="(id,i) in cur.exercises[m]" :key="id" class="mt-3 border-t border-[#333] pt-3"><b class="capitalize text-sm">{{ list(m).find(e=>e.exerciseId===id)?.name||id }}</b><div class="flex flex-wrap items-center gap-3 mt-2"><label class="flex items-center gap-2">{{ $tr('Sets') }}<NumField v-model="plan.target(id).sets" :min="1" :max="50" :label="$tr('Sets')" input-class="bg-[#23262d] rounded px-3 py-2 font-bold min-w-14 text-center" /></label><label class="flex items-center gap-2">{{ $tr('Reps') }}<NumField v-model="plan.target(id).reps" :min="1" :max="1000" :label="$tr('Reps')" input-class="bg-[#23262d] rounded px-3 py-2 font-bold min-w-14 text-center" /></label><label class="flex items-center gap-2">{{ $tr('Kg') }}<NumField v-model="plan.target(id).kg" :min="0" :max="1000" decimals :label="$tr('Kg')" input-class="bg-[#23262d] rounded px-3 py-2 font-bold min-w-16 text-center" /></label><button @click="plan.moveExercise(day,m,i,-1)">↑</button><button @click="plan.moveExercise(day,m,i,1)">↓</button><button @click="plan.toggleEx(day,m,id)">{{ $tr('Remove') }}</button></div></div><div class="flex gap-4 mt-4"><button @click="plan.moveMuscle(day,cur!.muscles.indexOf(m),-1)">↑ {{ $tr('Muscle') }}</button><button @click="plan.moveMuscle(day,cur!.muscles.indexOf(m),1)">↓ {{ $tr('Muscle') }}</button></div></details>
    </div>
  </section>
  <button class="btn-dark md:hidden block w-full text-center mt-6 mb-28" :disabled="!count" @click="save">{{ $tr('Save and activate') }}</button>
</template>

<style scoped>
.muscle-row{position:relative;display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:6px;padding:11px 12px;cursor:pointer;text-align:start}
.muscle-row-plain{border-bottom:1px solid #232323;border-radius:0}
.muscle-row-sel{border:2.5px solid #D41514;border-radius:12px;box-shadow:0 0 0 1.5px rgba(212,21,20,.45),0 8px 22px rgba(212,21,20,.30);transform:scale(1.02);z-index:2;margin:10px 0 12px}
.dbadge{display:inline-flex;flex-direction:column;align-items:center;line-height:1;margin-inline-start:8px;color:#fff}
.dbadge b{font-size:12px;font-weight:800}
.dbadge svg{margin-top:1px;opacity:.9}
.row-check{position:absolute;top:-10px;inset-inline-end:-6px;width:24px;height:24px;border-radius:50%;background:#D41514;color:#fff;display:grid;place-items:center;font-size:14px;font-weight:900;box-shadow:0 2px 8px rgba(0,0,0,.6);border:2px solid #000}
.eq-row{display:flex;align-items:center;justify-content:space-between;width:100%;padding:9px 2px;border-bottom:1px solid #232323;font-size:14px;cursor:pointer;text-align:start}
.pick-card{position:relative;transition:transform .15s}
.pick-card-sel{border:2.5px solid #D41514!important;box-shadow:0 0 0 1.5px rgba(212,21,20,.5),0 6px 18px rgba(212,21,20,.35);transform:scale(1.02)}
.card-check{position:absolute;top:-8px;inset-inline-end:-6px;width:24px;height:24px;border-radius:50%;background:#D41514;color:#fff;display:grid;place-items:center;font-size:14px;font-weight:900;box-shadow:0 2px 8px rgba(0,0,0,.6);border:2px solid #000;z-index:2}
</style>
