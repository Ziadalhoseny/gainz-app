<script setup lang="ts">
const route = useRoute(); const id = route.params.id as string
const ses = useSession(); onMounted(() => ses.load())
const { data, error } = await useFetch<any>(`/api/exercises/${id}`)
const ex = computed(() => data.value?.data)
const rows = computed(() => ex.value ? ses.rows(id) : [])
const saved = ref(false)
function save() { saved.value = ses.finish(id, ex.value.name, ex.value.targetMuscles?.[0]) }
</script>
<template>
  <NuxtLink to="/muscles" class="text-sm text-[#CDCBCA]">{{ $tr('‹ Muscles') }}</NuxtLink>
  <p v-if="error" class="mt-4 text-[#D41514]">{{ $tr('Couldn\'t load this exercise.') }}</p>
  <div v-else-if="ex" class="md:grid md:grid-cols-2 gap-4 mt-3">
    <div>
      <div class="flex items-start justify-between"><h1 class="text-2xl font-bold capitalize">{{ ex.name }}</h1><FavHeart :fav="{ id, name: ex.name, gifUrl: ex.gifUrl, muscle: ex.targetMuscles?.[0] }"/></div>
      <div class="text-sm text-[#CDCBCA] capitalize">{{ ex.targetMuscles?.join(', ') }} · {{ ex.equipments?.join(', ') }}</div>
      <img :src="ex.gifUrl" :alt="ex.name" class="mt-3 rounded-xl bg-white w-full max-w-sm">
      <ol class="mt-4 space-y-2 text-sm text-[#CDCBCA] list-decimal ps-5"><li v-for="(s, i) in ex.instructions" :key="i">{{ s.replace(/^Step:\d+\s*/, '') }}</li></ol>
      <p class="mt-4 text-xs text-[#CDCBCA]">{{ $tr('Exercise data by ExerciseDB / AscendAPI (non-commercial)') }}</p>
    </div>
    <div class="card p-4 bg-black mt-4 md:mt-0 self-start">
      <b>{{ $tr('Log sets') }}</b>
      <div v-if="ses.last(id)" class="text-xs text-[#CDCBCA] mt-1">{{ $tr('Last') }}: {{ ses.last(id)!.sets[0]?.kg }} {{ $tr('kg') }} × {{ ses.last(id)!.sets[0]?.reps }} · {{ $tr('Best') }} {{ ses.best(id) }} {{ $tr('kg') }}</div>
      <div v-for="(r, i) in rows" :key="i" class="flex items-center gap-2 mt-3">
        <span class="w-6 text-sm text-[#CDCBCA]">{{ i + 1 }}</span>
        <input v-model.number="r.kg" type="number" min="0" step="0.5" inputmode="decimal" class="w-20 bg-[#222] rounded px-2 py-2" aria-label="kg"><span class="text-xs">{{ $tr('kg') }}</span>
        <input v-model.number="r.reps" type="number" min="0" inputmode="numeric" class="w-16 bg-[#222] rounded px-2 py-2" aria-label="reps"><span class="text-xs">{{ $tr('reps') }}</span>
        <button class="ms-auto w-8 h-8 rounded-full border" :class="r.done ? 'bg-[#D41514] border-[#D41514]' : 'border-[#555]'" :aria-label="'Done set ' + (i + 1)" @click="r.done = !r.done">✓</button>
      </div>
      <div class="mt-3"><RestTimer /></div><div class="flex gap-2 mt-4"><button class="btn-dark" @click="ses.addSet(id)">{{ $tr('+ Set') }}</button><button class="btn-red" @click="save">{{ $tr('Save') }}</button></div>
      <p v-if="saved" class="text-sm mt-2 text-[#CDCBCA]">{{ $tr('Saved. See it in Progress.') }}</p>
    </div>
  </div>
  <p v-else class="mt-4 text-[#CDCBCA]">{{ $tr('Loading…') }}</p>
</template>
