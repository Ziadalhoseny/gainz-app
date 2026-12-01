<script setup lang="ts">
import { usePlan } from '~/stores/plan'
import { useSession } from '~/stores/session'
import { useCatalog } from '~/stores/catalog'
import { useToday } from '~/composables/useToday'
const plan = usePlan(); const ses = useSession(); onMounted(() => ses.load())
const cat = useCatalog()
const {day:today} = useToday()
const picked = computed(() => (Object.values(today.value?.exercises || {}) as string[][]).flat())
const details=ref<Record<string,string>>({});watch(picked,async ids=>{for(const id of ids){try{const r:any=await $fetch('/api/exercises/'+id);details.value[id]=r.data.name}catch{}}},{immediate:true})
const exName = (id:string) => (Object.values(cat.byMuscle).flat().find((e:any)=>e.exerciseId===id) as any)?.name || details.value[id] || id
</script>
<template>
  <div class="page-head"><h1 class="text-3xl font-bold">{{ $tr('Workout') }}</h1>
  <p class="text-sm text-[#CDCBCA]">{{ $tr('Today') }}: {{ $tr(today?.name || '') }} · {{ today?.muscles.map((m: string)=>$tr(m)).join(' · ') }}</p></div>
  <NuxtLink to="/muscles" class="btn-red inline-block">{{ $tr('Pick an exercise to log') }}</NuxtLink>
  <div v-if="picked.length" class="mt-5 space-y-3"><NuxtLink v-for="id in picked" :key="id" :to="`/workout/${id}`" class="card p-4 flex justify-between"><b class="capitalize">{{ exName(id) }}</b><span>›</span></NuxtLink></div>
  <h2 class="font-bold mt-8">{{ $tr('History') }}</h2>
  <p v-if="!ses.history.length" class="text-[#CDCBCA] text-sm mt-2">{{ $tr('Nothing logged yet.') }}</p>
  <div v-for="(h, i) in [...ses.history].reverse()" :key="i" class="card p-3 bg-black mt-2 text-sm"><b class="capitalize">{{ h.name }}</b> · {{ new Date(h.date).toLocaleDateString() }} · {{ h.sets.map(s => `${s.kg}×${s.reps}`).join(', ') }}</div>
</template>
