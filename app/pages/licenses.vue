<script setup lang="ts">
const { data } = await useFetch<any[]>('/licenses.json')
</script>
<template>
  <NuxtLink to="/about" class="btn-dark inline-block text-sm !py-2 !px-4 border-[#CDCBCA]/60">{{ $tr('About') }}</NuxtLink>
  <div class="page-head"><h1 class="text-3xl font-bold">{{ $tr('Open source licenses') }}</h1>
  <p class="text-sm text-[#CDCBCA] mt-2">{{ $tr('Generated from the installed dependency lockfile.') }}</p></div>
  <div class="card bg-[#111] p-4 mt-4"><div v-for="(p,i) in data" :key="i" class="py-3 border-b border-[#333] break-words"><b dir="ltr">{{ p.name }} {{ p.version }}</b><p class="text-sm text-[#CDCBCA]">{{ p.license }}</p></div></div>
</template>
