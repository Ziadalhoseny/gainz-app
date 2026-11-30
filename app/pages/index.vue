<script setup lang="ts">const { t, locale } = useI18n()</script>
<template>
  <section dir="ltr" class="hero-grad hero-card rounded-3xl relative overflow-hidden h-[calc(100svh-32px)] min-h-[600px] md:h-auto md:min-h-[590px] p-6 md:p-10">
    <h1 v-if="locale !== 'ar'" class="md:hidden mt-12 max-w-[340px] text-[60px] font-extrabold leading-[1]"><span class="text-[#D41514]">{{ $tr('Train') }}</span> {{ $tr('in your') }} <span class="text-[#D41514]">{{ $tr('own') }}</span> <span class="text-[#D41514]">{{ $tr('way.') }}</span></h1>
    <h1 v-if="locale === 'ar'" dir="rtl" class="md:hidden mt-12 max-w-[340px] text-[60px] font-extrabold leading-[1.1]">تمرّن <span class="text-[#D41514]">بطريقتك</span>.</h1>
    <div v-if="locale === 'ar'" dir="rtl" class="hidden md:block absolute left-12 top-[68px] text-[88px] font-extrabold leading-[1.2] text-[#D41514]">بطريقتك.</div>
    <div v-if="locale === 'ar'" dir="rtl" class="hidden md:block absolute right-12 top-[68px] text-[88px] font-extrabold leading-[1.2]">تمرّن</div>
    <div v-if="locale !== 'ar'" class="hidden md:block absolute start-12 top-[68px] text-[118px] font-extrabold leading-[.95]"><span class="text-[#D41514]">{{ $tr('Train') }}</span><br>{{ $tr('in') }}</div>
    <div v-if="locale !== 'ar'" class="hidden md:block absolute end-12 top-[68px] text-end text-[118px] font-extrabold leading-[.95]">{{ $tr('your') }}<br><span class="text-[#D41514]">{{ $tr('own') }}</span><br><span class="text-[#D41514]">{{ $tr('way.') }}</span></div>
    <div class="hidden md:block absolute w-[594px] h-[594px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ff3a38]/85 pointer-events-none" style="left:58.6%;top:307px"/>
    <div class="hidden md:block absolute w-[738px] h-[738px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ff3a38]/55 pointer-events-none" style="left:58.6%;top:307px"/>
    <div class="md:hidden absolute w-[280px] h-[280px] left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ff4a48]/85 pointer-events-none"/>
    <div class="md:hidden absolute w-[400px] h-[400px] left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ff4a48]/60 pointer-events-none"/>
    <div class="absolute left-1/2 -translate-x-1/2 bottom-[200px] md:bottom-4 w-[360px] h-[400px] md:w-[420px] md:h-[520px] pointer-events-none" style="background:radial-gradient(closest-side,rgba(255,40,40,.6),transparent)"/>
    <img src="/img/char_home.png" alt="" class="absolute bottom-[236px] md:bottom-0 left-1/2 -translate-x-1/2 h-[min(40svh,350px)] md:h-[540px] pointer-events-none">
    <div :dir="locale==='ar'?'rtl':'ltr'" class="absolute left-5 md:left-10 bottom-[104px] md:bottom-6 right-5 md:right-auto md:max-w-sm">
      <p class="text-sm text-[#CDCBCA] mb-4">{{ t('home.sub') }}</p>
      <NuxtLink to="/workout" class="btn-dark block md:inline-block text-center">{{ t('home.start') }} · {{ $tr('Push Day') }}</NuxtLink>
    </div>
    <div class="hidden md:block absolute right-10 bottom-8 text-right" :dir="locale==='ar'?'rtl':'ltr'"><div class="text-xs text-[#CDCBCA]">{{ $tr('Today') }}</div><div class="text-2xl font-bold">{{ $tr('Push Day') }}</div><div class="text-xs text-[#CDCBCA]">{{ $tr('Chest · Triceps · Delts') }}</div></div>
  </section>
  <div class="grid md:grid-cols-3 gap-3 mt-4">
    <div class="card p-4"><div class="text-xs text-[#CDCBCA]">{{ $tr('Current plan') }}</div><div class="font-bold">{{ $tr('Push / Pull / Legs') }}</div><div class="text-xs text-[#CDCBCA]">{{ $tr('Month · Week 2 of 4') }}</div></div>
    <div class="card p-4"><div class="text-xs text-[#CDCBCA]">{{ $tr('Next up') }}</div><div class="font-bold">{{ $tr('Bench Press · 4 × 8') }}</div><div class="text-xs text-[#CDCBCA]">{{ $tr('Last: 60 kg') }}</div></div>
    <div class="card p-4"><div class="text-xs text-[#CDCBCA]">{{ $tr('Bench Press best') }}</div><div class="font-bold text-[#D41514]">{{ $tr('70 kg') }} <span class="text-xs bg-[#D41514] text-white rounded-full px-2 py-0.5 ms-1">{{ $tr('+10 kg') }}</span></div></div>
  </div>
  <p class="mt-4 text-xs text-[#CDCBCA]">{{ t('credit') }}</p>
</template>
