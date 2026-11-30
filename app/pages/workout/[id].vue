<script setup lang="ts">
const route = useRoute(); const id = route.params.id as string
const ses = useSession(); onMounted(() => ses.load())
const { data, error } = await useFetch<any>(`/api/exercises/${id}`)
const ex = computed(() => data.value?.data)
const rows = computed(() => ex.value ? ses.rows(id) : [])
const saved = ref(false); const setNo = ref(1); const rt = ref<any>(null)
function toggle(r: any, i: number) { r.done = !r.done; if (r.done) { setNo.value = i + 1; rt.value?.start(90) } }
function save() { saved.value = ses.finish(id, ex.value.name, ex.value.targetMuscles?.[0]) }
</script>
<template>
  <p v-if="error" class="mt-4 text-[#D41514]">{{ $tr('Couldn\'t load this exercise.') }}</p>
  <div v-else-if="ex">
    <div class="flex items-start justify-between gap-3">
      <div><NuxtLink :to="`/exercise/${id}`" class="text-sm text-[#CDCBCA]/80 capitalize">{{ $tr(ex.targetMuscles?.[0] ?? '') }} · {{ $tr(ex.equipments?.[0] ?? '') }}</NuxtLink>
        <h1 class="text-3xl md:text-4xl font-extrabold capitalize leading-tight">{{ ex.name }}</h1></div>
      <div class="flex items-center gap-3"><FavHeart :fav="{ id, name: ex.name, gifUrl: ex.gifUrl, muscle: ex.targetMuscles?.[0] }"/>
        <button class="hidden md:block btn-dark border border-[#CDCBCA]/50" @click="save">{{ $tr('Finish exercise') }}</button></div>
    </div>
    <div class="flex flex-col md:grid md:grid-cols-2 gap-4 mt-4">
      <div class="max-md:contents">
        <div class="rounded-2xl bg-white overflow-hidden flex items-center justify-center max-md:order-1" :class="rt?.active && 'max-md:hidden'"><img :src="ex.gifUrl" :alt="ex.name" class="w-full max-h-[330px] object-contain"></div>
        <div class="flex flex-wrap gap-2 mt-4 max-md:mt-0 max-md:order-2" :class="rt?.active && 'max-md:hidden'"><span v-for="(m, i) in [...(ex.targetMuscles || []), ...(ex.secondaryMuscles || [])].slice(0, 4)" :key="m" class="rounded-full px-4 py-1.5 text-sm font-bold capitalize" :class="i === 0 ? 'bg-[#D41514]' : 'bg-[#111] border border-[#333] font-normal'">{{ $tr(m) }}</span></div>
        <div class="card bg-[#141010] p-4 mt-4 max-md:mt-0 max-md:order-4"><div class="font-bold">{{ $tr('How to') }}</div>
          <ol class="mt-2 space-y-1.5 text-sm text-[#CDCBCA]"><li v-for="(st, i) in ex.instructions" :key="i" class="border-b border-[#2a2020] pb-1.5 last:border-0">{{ i + 1 }}. {{ st.replace(/^Step:\d+\s*/, '') }}</li></ol></div>
      </div>
      <div class="max-md:contents md:self-start md:space-y-4">
        <RestTimer ref="rt" class="max-md:order-0" :set-no="setNo" />
        <div class="card bg-[#111] p-4 max-md:order-3">
          <b class="text-lg">{{ $tr('Log today') }}</b>
          <div class="grid grid-cols-[28px_1fr_1fr_28px] gap-2 text-xs text-[#CDCBCA] mt-3 px-3 text-center"><span class="text-start">{{ $tr('Set') }}</span><span>{{ $tr('Reps') }}</span><span>{{ $tr('Kg') }}</span><span/></div>
          <div v-for="(r, i) in rows" :key="i" class="grid grid-cols-[28px_1fr_1fr_28px] items-center gap-2 mt-2 rounded-xl bg-black px-3 py-2.5">
            <span class="font-bold">{{ i + 1 }}</span>
            <input v-model.number="r.reps" type="number" min="0" inputmode="numeric" class="mx-auto w-14 text-center bg-[#2a2d36] rounded-lg py-1.5 font-bold" :aria-label="$tr('reps')">
            <input v-model.number="r.kg" type="number" min="0" step="0.5" inputmode="decimal" class="mx-auto w-16 text-center bg-[#2a2d36] rounded-lg py-1.5 font-bold" :aria-label="$tr('kg')">
            <button class="justify-self-end w-6 h-6 rounded-full text-sm leading-none" :class="r.done ? 'text-[#D41514]' : 'border border-[#D41514]'" :aria-label="$tr('Done set') + ' ' + (i + 1)" @click="toggle(r, i)">{{ r.done ? '✓' : '' }}</button>
          </div>
          <button class="btn-dark w-full mt-3 border border-[#CDCBCA]/60" @click="ses.addSet(id)">{{ $tr('+ Add set') }}</button>
          <div v-if="ses.last(id)" class="text-sm text-[#CDCBCA] mt-3">{{ $tr('Last time') }}: {{ ses.last(id)!.sets.length }} × {{ ses.last(id)!.sets[0]?.reps }} · {{ ses.last(id)!.sets[0]?.kg }} {{ $tr('kg') }}</div>
          <button class="md:hidden btn-red w-full mt-3" @click="save">{{ $tr('Finish exercise') }}</button>
          <p v-if="saved" class="text-sm mt-2 text-[#CDCBCA]">{{ $tr('Saved. See it in Progress.') }}</p>
        </div>
      </div>
    </div>
    <p class="mt-4 text-xs text-[#CDCBCA]">{{ $tr('Exercise data by ExerciseDB / AscendAPI (non-commercial)') }}</p>
  </div>
  <p v-else class="mt-4 text-[#CDCBCA]">{{ $tr('Loading…') }}</p>
</template>
