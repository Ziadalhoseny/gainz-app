<script setup lang="ts">
import { accountStorage } from '~/utils/accountStorage'

const props = defineProps<{ setNo?: number }>()
const active = ref(false); const paused = ref(false); const left = ref(0); const total = ref(90); let t: any; let until=0
const { $tr } = useNuxtApp() as any
function tick() { left.value=Math.max(0,Math.ceil((until-Date.now())/1000)); if (left.value <= 0) { left.value = 0; stop() } }
function defRest() { try { return JSON.parse(accountStorage.getItem('gainz_prefs') || '{}').rest || 90 } catch { return 90 } }
function start(s = defRest()) { clearInterval(t); total.value = s; left.value = s; active.value = true; paused.value = false; until=Date.now()+s*1000; t = setInterval(tick, 1000) }
function stop() { clearInterval(t); active.value = false; paused.value = false }
function pause() { if (paused.value) { until=Date.now()+left.value*1000; t = setInterval(tick, 1000); paused.value = false } else { clearInterval(t); paused.value = true } }
function adj(d: number) { left.value = Math.max(1, left.value + d); total.value = Math.max(total.value, left.value); if (!paused.value) until=Date.now()+left.value*1000 }
onBeforeUnmount(() => clearInterval(t)); defineExpose({ start, stop, active })
const R = 67; const C = 2 * Math.PI * R
const mmss = computed(() => String(Math.floor(left.value / 60)).padStart(2, '0') + ':' + String(left.value % 60).padStart(2, '0'))
</script>
<template>
  <div v-if="active" dir="ltr" class="rest-panel card bg-[#111] p-5 text-center">
    <div class="font-bold text-lg">{{ $tr('Rest timer') }}</div>
    <div class="text-sm text-[#CDCBCA]">{{ $tr('Set') }} {{ props.setNo ?? '' }} {{ $tr('done') }}<span class="max-md:hidden">. {{ $tr('Next set starts after the rest.') }}</span></div>
    <div class="timer-ring relative mx-auto mt-4">
      <svg viewBox="0 0 150 150" class="absolute inset-0 -rotate-90"><circle cx="75" cy="75" :r="R" fill="none" stroke="#2a2a2a" stroke-width="5"/><circle cx="75" cy="75" :r="R" fill="none" stroke="#D41514" stroke-width="5" stroke-linecap="butt" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - left / total)" style="transition:stroke-dashoffset 1s linear;filter:drop-shadow(0 0 3px #D41514)"/></svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center"><div class="timer-time font-extrabold">{{ mmss }}</div><div class="text-xs text-[#CDCBCA]">{{ $tr('remaining') }}</div></div>
    </div>
    <div class="flex justify-center gap-2 mt-4 text-sm">
      <button class="rounded-full border border-[#444] bg-[#111] px-4 py-1.5" @click="adj(-15)">- 15{{ $tr('s') }}</button>
      <button class="rounded-full border border-[#444] bg-[#111] px-4 py-1.5" @click="adj(15)">+ 15{{ $tr('s') }}</button>
      <button class="rounded-full border border-[#444] bg-[#111] px-4 py-1.5" @click="start(90)">90 {{ $tr('sec') }}</button>
    </div>
    <div class="flex gap-3 mt-4 max-md:w-full"><button class="pause-rest btn-dark border border-[#CDCBCA]/60 max-md:flex-1" @click="pause">{{ $tr(paused ? 'Resume' : 'Pause') }}</button><button class="skip-rest btn-dark !mt-0 border border-[#CDCBCA]/60 max-md:flex-1" @click="stop">{{ $tr('Skip rest') }}</button></div>
  </div>
</template>

<style scoped>
.rest-panel{min-height:450px;padding-bottom:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;border-radius:20px}
.timer-ring{width:240px;height:240px}.timer-time{font-size:48px;line-height:1.1}
.skip-rest{align-self:center}
@media(max-width:767px){.rest-panel{min-height:0;padding:16px}.timer-ring{width:130px;height:130px;margin-top:8px}.timer-time{font-size:30px}.rest-panel button.rounded-full{padding-top:3px;padding-bottom:3px}.skip-rest,.pause-rest{height:52px}.rest-panel>div:nth-last-child(2){margin-top:6px}}
</style>
