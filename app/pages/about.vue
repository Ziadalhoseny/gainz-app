<script setup lang="ts">
const NL = resolveComponent('NuxtLink')
const items = [{ t: 'Terms of use', to: '/terms' }, { t: 'Privacy policy', to: '/privacy' }]
</script>
<template>
  <div class="page-head"><h1 class="text-3xl md:text-4xl font-extrabold">{{ $tr('About') }}</h1>
  <p class="text-sm text-[#CDCBCA]/80">GainZ · {{ $tr('version') }} 1.0</p></div>
  <div class="mt-4 md:grid md:grid-cols-2 gap-4 items-start">
    <div class="card bg-[#121212] p-5 mb-3 md:mb-0 md:min-h-[210px] md:!p-7">
      <BrandMark class="!text-[30px]"/>
      <div class="font-bold text-lg mt-4">{{ $tr('Train in your own way') }}</div>
      <p class="text-sm text-[#CDCBCA]/80 mt-2">{{ $tr('GainZ helps you pick a training split, log every set and watch your weights climb.') }}</p>
    </div>
    <div class="md:card md:bg-[#121212] md:p-7 space-y-3">
      <b class="max-md:hidden">{{ $tr('Credits') }}</b>
      <div class="card md:!bg-[#23262d] md:!border-0 bg-[#121212] p-4"><b>{{ $tr('Exercise data and GIFs') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('Exercise data and GIFs are provided by ExerciseDB, an open-source project by AscendAPI.') }}</p><a href="https://oss.exercisedb.dev" target="_blank" rel="noopener" class="inline-block mt-2 text-sm font-bold text-[#D41514]">ExerciseDB / AscendAPI ›</a></div>
      <div class="card md:!bg-[#23262d] md:!border-0 bg-[#121212] p-4"><b>{{ $tr('Non-commercial project') }}</b><p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('GainZ is a non-commercial project. It is free to use and has no ads or paid plans.') }}</p></div>
    </div>
  </div>
  <div class="mt-3 max-md:space-y-3 md:card md:bg-[#121212] md:px-7 md:py-4">
    <component :is="i.to ? NL : 'div'" v-for="i in items" :key="i.t" :to="i.to || undefined" class="flex justify-between items-center max-md:card max-md:bg-[#121212] max-md:px-4 py-3.5 md:border-b md:border-[#2a2a2a] md:last:border-0 font-bold text-sm transition hover:border-[#D41514] hover:bg-[#D41514]/10"><span>{{ $tr(i.t) }}</span><span class="text-[#CDCBCA]/80">›</span></component>
  </div>
</template>
