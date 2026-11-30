<script setup lang="ts">const { t } = useI18n()</script>
<template>
  <section class="hero-grad rounded-3xl relative overflow-hidden min-h-[700px] md:min-h-[590px] p-6 md:p-10">
    <h1 class="md:hidden mt-8 max-w-[330px] text-[56px] font-extrabold leading-[1]"><span class="text-[#D41514]">Train</span> in your <span class="text-[#D41514]">own</span> way.</h1>
    <div class="hidden md:block absolute start-12 top-[68px] text-[118px] font-extrabold leading-[.95]"><span class="text-[#D41514]">Train</span><br>in</div>
    <div class="hidden md:block absolute end-12 top-[68px] text-end text-[118px] font-extrabold leading-[.95]">your<br><span class="text-[#D41514]">own</span><br>way.</div>
    <div class="hidden md:block absolute top-[21px] w-[640px] h-[640px] rounded-full border-[3px] border-[#D41514]/90 pointer-events-none" style="left:calc(59% - 320px)"/>
    <div class="md:hidden absolute left-1/2 top-[450px] -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full border-[3px] border-[#D41514]/90 pointer-events-none"/>
    <div class="md:hidden absolute left-1/2 top-[450px] -translate-x-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full border-[2px] border-[#D41514]/70 pointer-events-none"/>
    <div class="absolute left-1/2 -translate-x-1/2 bottom-0 md:bottom-4 w-[360px] h-[360px] md:w-[420px] md:h-[520px] pointer-events-none" style="background:radial-gradient(closest-side,rgba(255,40,40,.45),transparent)"/>
    <img src="/img/char_home.png" alt="" class="absolute bottom-40 md:bottom-0 start-1/2 -translate-x-1/2 h-[290px] md:h-[540px] pointer-events-none">
    <div class="absolute start-6 md:start-10 bottom-6 end-6 md:end-auto md:max-w-sm">
      <p class="text-sm text-[#CDCBCA] mb-4">{{ t('home.sub') }}</p>
      <NuxtLink to="/workout" class="btn-dark block md:inline-block text-center">{{ t('home.start') }} · Push Day</NuxtLink>
    </div>
    <div class="hidden md:block absolute end-10 bottom-8 text-end"><div class="text-xs text-[#CDCBCA]">Today</div><div class="text-2xl font-bold">Push Day</div><div class="text-xs text-[#CDCBCA]">Chest · Triceps · Delts</div></div>
  </section>
  <div class="grid md:grid-cols-3 gap-3 mt-4">
    <div class="card p-4"><div class="text-xs text-[#CDCBCA]">Current plan</div><div class="font-bold">Push / Pull / Legs</div><div class="text-xs text-[#CDCBCA]">Month · Week 2 of 4</div></div>
    <div class="card p-4"><div class="text-xs text-[#CDCBCA]">Next up</div><div class="font-bold">Bench Press · 4 × 8</div><div class="text-xs text-[#CDCBCA]">Last: 60 kg</div></div>
    <div class="card p-4"><div class="text-xs text-[#CDCBCA]">Bench Press best</div><div class="font-bold text-[#D41514]">70 kg <span class="text-xs bg-[#D41514] text-white rounded-full px-2 py-0.5 ms-1">+10 kg</span></div></div>
  </div>
  <p class="mt-4 text-xs text-[#CDCBCA]">{{ t('credit') }}</p>
</template>
