<script setup lang="ts">
import { usePlan } from '~/stores/plan'
const route = useRoute(); const id = route.params.id as string
const { data, error } = await useExercise(id)
const ex = computed(() => data.value?.data)
const plan = usePlan(); onMounted(() => plan.restore())
const cap = (m?: string) => m ? m.charAt(0).toUpperCase() + m.slice(1) : ''
const prim = computed(() => ex.value?.targetMuscles?.[0] ?? '')
const added = ref(false);const chooseDay=ref(false);const selectedDay=ref(0)
function addToPlan() {
  const i = selectedDay.value
  const day = plan.days[i]; if (!day) return
  const m = day.muscles.find(m=>prim.value.toLowerCase().includes(m.toLowerCase())) || cap(prim.value);if(!day.muscles.includes(m))day.muscles.push(m)
  if (!(day.exercises[m] || []).includes(id)) plan.toggleEx(i, m, id)
  plan.save(); added.value = true
}
</script>
<template>
  <p v-if="error" class="mt-4 text-[#D41514]">{{ $tr('Couldn\'t load this exercise.') }}</p>
  <div v-else-if="ex">
    <div class="flex items-start justify-between gap-3">
      <div>
        <NuxtLink to="/muscles" class="text-sm text-[#CDCBCA]/80"><span class="max-md:hidden">{{ $tr('Muscles') }} › </span><span class="md:hidden">‹ </span>{{ $tr(cap(prim)) }} · {{ $tr(cap(ex.equipments?.[0])) }}</NuxtLink>
        <h1 class="text-3xl md:text-4xl font-extrabold capitalize leading-tight">{{ ex.name }}</h1>
      </div>
      <div class="flex items-center gap-3"><FavHeart class="md:hidden" :fav="{ id, name: ex.name, gifUrl: ex.gifUrl, muscle: prim, equipment: cap(ex.equipments?.[0]) }"/>
        <div class="max-md:hidden flex items-center gap-2">
          <FavHeart pill :fav="{ id, name: ex.name, gifUrl: ex.gifUrl, muscle: prim, equipment: cap(ex.equipments?.[0]) }"/>
          <button class="btn-dark border border-[#CDCBCA]/50" @click="chooseDay=true">{{ added ? $tr('Added') : $tr('Add to plan') }}</button>
          <NuxtLink :to="`/workout/${id}`" class="btn-dark border border-[#CDCBCA]/50">{{ $tr('Log sets') }}</NuxtLink>
        </div>
      </div>
    </div>
    <div class="mt-4 md:grid md:grid-cols-[1.15fr_1fr] gap-4 items-start">
      <div>
        <div class="exercise-gif rounded-2xl bg-white overflow-hidden flex items-center justify-center"><img :src="ex.gifUrl" :alt="ex.name" class="w-full max-h-[340px] object-contain"></div>
        <div class="muscle-info card bg-[#121212] p-4 md:p-5 mt-4">
          <b>{{ $tr('Muscles worked') }}</b>
          <div class="text-xs text-[#CDCBCA]/80 mt-3 md:mt-4">{{ $tr('Primary') }}</div>
          <div class="flex flex-wrap gap-2 mt-1 md:mt-2.5"><span v-for="m in ex.targetMuscles || []" :key="m" class="rounded-full px-4 py-1.5 md:px-[18px] md:py-2 text-sm md:text-[15px] font-bold bg-[#D41514] capitalize">{{ $tr(cap(m)) }}</span></div>
          <template v-if="ex.secondaryMuscles?.length"><div class="text-xs text-[#CDCBCA]/80 mt-3 md:mt-4">{{ $tr('Secondary') }}</div>
          <div class="flex flex-wrap gap-2 mt-1 md:mt-2.5"><span v-for="m in ex.secondaryMuscles" :key="m" class="rounded-full px-4 py-1.5 md:px-[18px] md:py-2 text-sm md:text-[15px] border border-[#444] capitalize">{{ $tr(cap(m)) }}</span></div></template>
        </div>
      </div>
      <div class="how-to card bg-[#121212] p-4 mt-4 md:mt-0">
        <b>{{ $tr('How to') }}</b>
        <ol class="mt-2 text-sm">
          <li v-for="(st, i) in ex.instructions" :key="i" class="flex gap-3 py-2.5 border-b border-[#2a2a2a] last:border-0"><b>{{ Number(i) + 1 }}</b><span dir="auto" class="text-start">{{ st.replace(/^Step:\d+\s*/, '') }}</span></li>
        </ol>
        <div class="max-md:hidden flex justify-between text-xs text-[#CDCBCA]/80 mt-3"><span>{{ $tr('Equipment') }}: {{ $tr(cap(ex.equipments?.[0])) }}</span></div>
      </div>
    </div>
    <div class="md:hidden mt-4 space-y-3">
      <button class="btn-dark w-full border border-[#CDCBCA]/60" @click="chooseDay=true">{{ added ? $tr('Added') : $tr('Add to plan') }}</button>
      <NuxtLink :to="`/workout/${id}`" class="btn-red block text-center">{{ $tr('Log sets') }}</NuxtLink>
    </div>
    <div v-if="chooseDay" class="fixed inset-0 z-50 bg-black/75 grid place-items-center p-4"><div class="card bg-[#111] p-5 w-full max-w-md"><h2 class="text-xl font-bold">{{ $tr('Choose day') }}</h2><select v-model="selectedDay" class="w-full bg-[#23262d] p-3 mt-3"><option v-for="(day,i) in plan.days" :key="i" :value="i">{{ i+1 }} · {{ $tr(day.name) }}</option></select><button class="btn-red mt-4" @click="addToPlan();chooseDay=false">{{ $tr('Add to plan') }}</button><button class="btn-dark ms-3" @click="chooseDay=false">{{ $tr('Cancel') }}</button></div></div>
    <p class="mt-4 text-xs text-[#CDCBCA]/70">{{ $tr('Exercise data by ExerciseDB / AscendAPI (non-commercial)') }}</p>
  </div>
  <p v-else class="mt-4 text-[#CDCBCA]">{{ $tr('Loading…') }}</p>
</template>

<style scoped>
@media(min-width:768px){.exercise-gif{min-height:360px}.exercise-gif img{max-height:360px}}
@media(max-width:767px){.exercise-gif{height:220px}.exercise-gif img{height:100%}.muscle-info,.how-to{background:none!important;border:0;padding:0;border-radius:0}.muscle-info>b{display:block}.muscle-info>div.flex+div.flex{margin-top:0}.muscle-info>div.text-xs{display:none}.muscle-info>div.flex{display:inline-flex;margin-inline-end:8px;margin-top:12px}.muscle-info>div.flex>span:not(.bg-\[\#D41514\]){background:#111}.how-to{margin-top:24px}.how-to li{padding:6px 0}}
</style>
