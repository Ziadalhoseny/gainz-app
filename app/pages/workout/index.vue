<script setup lang="ts">
const plan = usePlan(); const ses = useSession(); onMounted(() => ses.load())
const cat = useCatalog()
const picked = computed(() => Object.values(today.value?.exercises || {}).flat())
const exName = (id:string) => (Object.values(cat.byMuscle).flat().find((e:any)=>e.exerciseId===id) as any)?.name || id
const today = computed(() => plan.days[0])
</script>
<template>
  <h1 class="text-3xl font-bold">{{ $tr('Workout') }}</h1>
  <p class="text-sm text-[#CDCBCA]">{{ $tr('Today') }}: {{ $tr(today?.name || '') }} · {{ today?.muscles.map(m => $tr(m)).join(' · ') }}</p>
  <NuxtLink to="/muscles" class="btn-red inline-block mt-4">{{ $tr('Pick an exercise to log') }}</NuxtLink>
  <div v-if="picked.length" class="mt-5 space-y-3"><NuxtLink v-for="id in picked" :key="id" :to="`/workout/${id}`" class="card p-4 flex justify-between"><b class="capitalize">{{ exName(id) }}</b><span>›</span></NuxtLink></div>
  <h2 class="font-bold mt-8">{{ $tr('History') }}</h2>
  <p v-if="!ses.history.length" class="text-[#CDCBCA] text-sm mt-2">{{ $tr('Nothing logged yet.') }}</p>
  <div v-for="(h, i) in [...ses.history].reverse()" :key="i" class="card p-3 bg-black mt-2 text-sm"><b class="capitalize">{{ h.name }}</b> · {{ new Date(h.date).toLocaleDateString() }} · {{ h.sets.map(s => `${s.kg}×${s.reps}`).join(', ') }}</div>
</template>
