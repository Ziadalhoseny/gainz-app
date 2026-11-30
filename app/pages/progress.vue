<script setup lang="ts">
const ses = useSession(); onMounted(() => ses.load())
const names = computed(() => [...new Map(ses.history.map(h => [h.exerciseId, h.name]))])
const pts = (id: string) => ses.history.filter(h => h.exerciseId === id).map(h => Math.max(...h.sets.map(s => s.kg)))
</script>
<template>
  <h1 class="text-3xl font-bold">{{ $t("progress.title") }}</h1>
  <NuxtLink to="/history" class="inline-block mt-2 text-sm underline text-[#CDCBCA]">Workout history ›</NuxtLink>
  <p v-if="!names.length" class="mt-6 text-[#CDCBCA]">No sessions yet. Log a set from any exercise and your best lifts show up here.</p>
  <div v-for="[id, name] in names" :key="id" class="card p-4 bg-black mt-4">
    <div class="flex justify-between"><b class="capitalize">{{ name }}</b><span class="text-[#D41514] font-bold">PR {{ ses.best(id) }} kg</span></div>
    <svg viewBox="0 0 100 30" class="w-full h-16 mt-2" preserveAspectRatio="none"><polyline fill="none" stroke="#D41514" stroke-width="1.5" :points="pts(id).map((v, i, a) => `${a.length > 1 ? i * 100 / (a.length - 1) : 50},${28 - (v / Math.max(...a, 1)) * 26}`).join(' ')"/></svg>
  </div>
</template>
