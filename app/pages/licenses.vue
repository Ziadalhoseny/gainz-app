<script setup lang="ts">
import core from '~/utils/licenses-core.json'
const all = ref<any[]>([])
const shown = ref(40)
const loading = ref(false)
const failed = ref(false)
const showAll = ref(false)
async function loadAll () {
  loading.value = true; failed.value = false
  try { all.value = await $fetch<any[]>('/licenses.json'); showAll.value = true } catch { failed.value = true }
  loading.value = false
}
const list = computed(() => showAll.value ? all.value.slice(0, shown.value) : (core as any[]))
</script>
<template>
  <NuxtLink to="/about" class="back-link">‹ {{ $tr('About') }}</NuxtLink>
  <div class="page-head"><h1 class="text-3xl font-bold">{{ $tr('Open source licenses') }}</h1>
  <p class="text-sm text-[#CDCBCA] mt-2">{{ $tr('Generated from the installed dependency lockfile.') }}</p></div>
  <div class="card bg-[#111] p-4 mt-4"><div v-for="(p,i) in list" :key="p.name + p.version + i" class="py-3 border-b border-[#333] break-words"><b dir="ltr">{{ p.name }} {{ p.version }}</b><p class="text-sm text-[#CDCBCA]">{{ p.license }}</p></div></div>
  <div class="mt-4 flex flex-col gap-3">
    <button v-if="!showAll" class="btn-dark w-full" :disabled="loading" @click="loadAll">{{ loading ? $tr('Loading…') : $tr('Show all dependencies') }}</button>
    <button v-else-if="shown < all.length" class="btn-dark w-full" @click="shown += 50">{{ $tr('Show more') }} ({{ shown }}/{{ all.length }})</button>
    <p v-if="failed" class="text-sm text-[#CDCBCA]">{{ $tr('Could not load the full list. Try again.') }}</p>
  </div>
</template>
