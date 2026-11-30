<script setup lang="ts">
const ses = useSession(); onMounted(() => ses.load())
const names = computed(() => [...new Map(ses.history.map(h => [h.exerciseId, h.name]))])
const pts = (id: string) => ses.history.filter(h => h.exerciseId === id).map(h => Math.max(...h.sets.map(s => s.kg)))
</script>
<template>
  <h1 class="text-3xl font-bold">{{ $t("progress.title") }}</h1>
  <NuxtLink v-if="names.length" to="/history" class="inline-block mt-2 text-sm underline text-[#CDCBCA]">{{ $tr('Workout history ›') }}</NuxtLink>
  <p v-if="!names.length" class="text-sm text-[#CDCBCA]">{{ $tr('No data yet') }}</p>
  <div v-if="!names.length" class="mt-4 md:grid md:grid-cols-[1.6fr_1fr] gap-4 items-start">
    <div class="card bg-[#121212] p-6 text-center">
      <div class="mx-auto w-[88px] h-[88px] rounded-full border-2 border-dashed border-[#D41514] text-[#D41514] text-4xl grid place-items-center">0</div>
      <b class="block text-2xl mt-4">{{ $tr('No workouts yet') }}</b>
      <p class="text-sm text-[#CDCBCA] mt-2">{{ $tr('Log your first workout and your progress chart will show up here.') }}</p>
      <NuxtLink to="/workout" class="btn-dark block mt-5 !border-[#CDCBCA]">{{ $tr('Start your first workout') }}</NuxtLink>
    </div>
    <div class="card bg-[#121212] p-5 text-center mt-4 md:mt-0">
      <b class="block">{{ $tr('History') }}</b>
      <p class="text-sm text-[#CDCBCA] mt-2">{{ $tr('Nothing logged. Finished sets will appear here.') }}</p>
    </div>
  </div>
  <div v-for="[id, name] in names" :key="id" class="card p-4 bg-black mt-4">
    <div class="flex justify-between"><b class="capitalize">{{ name }}</b><span class="text-[#D41514] font-bold">PR {{ ses.best(id) }} kg</span></div>
    <svg viewBox="0 0 100 30" class="w-full h-16 mt-2" preserveAspectRatio="none"><polyline fill="none" stroke="#D41514" stroke-width="1.5" :points="pts(id).map((v, i, a) => `${a.length > 1 ? i * 100 / (a.length - 1) : 50},${28 - (v / Math.max(...a, 1)) * 26}`).join(' ')"/></svg>
  </div>
</template>
