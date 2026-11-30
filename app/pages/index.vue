<script setup lang="ts">const { t } = useI18n()</script>
<template>
  <section class="hero-grad rounded-3xl relative overflow-hidden min-h-[520px] md:min-h-[400px] p-6 md:p-10">
    <h1 class="text-5xl md:text-7xl font-extrabold leading-[1.05] md:max-w-[34%]"><span class="text-[#D41514]">Train</span> in your <span class="text-[#D41514]">own</span> way.</h1>
    <img src="/img/char_home.png" alt="" class="absolute bottom-36 md:bottom-0 start-1/2 -translate-x-1/2 h-[250px] md:h-[400px] pointer-events-none">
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
