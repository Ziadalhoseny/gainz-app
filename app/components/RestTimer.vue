<script setup lang="ts">
const props = defineProps<{ setNo?: number }>()
const active = ref(false); const left = ref(0); const total = ref(90); let t: any
const { $tr } = useNuxtApp() as any
function tick() { left.value--; if (left.value <= 0) { left.value = 0; stop() } }
function defRest() { try { return JSON.parse(localStorage.getItem('gainz_prefs') || '{}').rest || 90 } catch { return 90 } }
function start(s = defRest()) { clearInterval(t); total.value = s; left.value = s; active.value = true; t = setInterval(tick, 1000) }
function stop() { clearInterval(t); active.value = false }
function adj(d: number) { left.value = Math.max(1, left.value + d); total.value = Math.max(total.value, left.value) }
onMounted(() => { if (location.search.includes('demorest')) start(72) })
onBeforeUnmount(() => clearInterval(t)); defineExpose({ start, stop })
const R = 62; const C = 2 * Math.PI * R
const mmss = computed(() => String(Math.floor(left.value / 60)).padStart(2, '0') + ':' + String(left.value % 60).padStart(2, '0'))
</script>
<template>
  <div v-if="active" dir="ltr" class="card bg-black p-5 text-center" style="box-shadow:0 0 30px rgba(212,21,20,.25)">
    <div class="font-bold text-lg">{{ $tr('Rest timer') }}</div>
    <div class="text-sm text-[#CDCBCA]">{{ $tr('Set') }} {{ props.setNo ?? '' }} {{ $tr('done') }}</div>
    <div class="relative mx-auto mt-4 w-[150px] h-[150px]">
      <svg viewBox="0 0 150 150" class="absolute inset-0 -rotate-90"><circle cx="75" cy="75" :r="R" fill="none" stroke="#2a2a2a" stroke-width="8"/><circle cx="75" cy="75" :r="R" fill="none" stroke="#D41514" stroke-width="8" stroke-linecap="round" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - left / total)" style="transition:stroke-dashoffset 1s linear;filter:drop-shadow(0 0 6px #D41514)"/></svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center"><div class="text-4xl font-extrabold">{{ mmss }}</div><div class="text-xs text-[#CDCBCA]">{{ $tr('remaining') }}</div></div>
    </div>
    <div class="flex justify-center gap-2 mt-4 text-sm">
      <button class="rounded-full border border-[#444] bg-[#111] px-4 py-1.5" @click="adj(-15)">- 15s</button>
      <button class="rounded-full border border-[#444] bg-[#111] px-4 py-1.5" @click="adj(15)">+ 15s</button>
      <button class="rounded-full border border-[#444] bg-[#111] px-4 py-1.5" @click="start(90)">90 {{ $tr('sec') }}</button>
    </div>
    <button class="btn-dark w-full mt-4 border border-[#CDCBCA]/60" @click="stop">{{ $tr('Skip rest') }}</button>
  </div>
</template>
