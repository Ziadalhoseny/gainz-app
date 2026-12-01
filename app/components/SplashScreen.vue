<script setup lang="ts">
const show = ref(false); const pct = ref(0)
const { $tr } = useNuxtApp() as any
onMounted(() => {
  document.documentElement.classList.remove('splash-pending')
  const q = new URLSearchParams(location.search); const force = q.has('splash');
  if (!force && sessionStorage.getItem('gainz_splash')) return
  sessionStorage.setItem('gainz_splash', '1'); show.value = true
  const t0 = Date.now(); const iv = setInterval(() => { pct.value = Math.min(100, (Date.now() - t0) / 18); if (pct.value >= 100) { clearInterval(iv); setTimeout(() => show.value = false, 150) } }, 40)
})
</script>
<template>
  <Transition leave-active-class="transition-opacity duration-300" leave-to-class="opacity-0">
    <div v-if="show" dir="ltr" class="splash-bg fixed inset-0 z-[100] flex flex-col items-center justify-center">
      <img src="/img/logo_mark.png" alt="" class="w-[330px] md:w-[410px] -mb-2">
      <div dir="ltr" class="text-[56px] md:text-[84px] font-extrabold leading-none text-[#CDCBCA]">Gain<span class="text-[#D41514]">Z</span></div>
      <div class="mt-3 text-sm md:text-lg text-[#CDCBCA]/80">{{ $tr('Train in your own way') }}</div>
      <div class="mt-8 h-[5px] w-[200px] md:w-[260px] rounded-full bg-[#2a2a2a] overflow-hidden"><div class="h-full bg-[#D41514] rounded-full" :style="{ width: pct + '%' }"/></div>
    </div>
  </Transition>
</template>
<style>.splash-bg{padding-bottom:30px;background:radial-gradient(58% 42% at 50% 38%,#7a100e 0%,#250606 45%,#0a0404 75%,#080808 100%)}@media(min-width:768px){.splash-bg{background:linear-gradient(180deg,#3b3a3a 0%,#4a4443 25%,#623534 50%,#8a1c1b 75%,#ce1514 100%)}}</style>
