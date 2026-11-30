<script setup lang="ts">
import { MUSCLES } from '~/utils/muscles'
const { t } = useI18n()
const store = useCatalog()
const sel = ref((useRoute().query.m as string) || 'chest'); const search = ref('')
const cur = computed(() => MUSCLES.find(m => m.key === sel.value)!)
const key = computed(() => cur.value.api + '|' + search.value)
const list = computed(() => store.byMuscle[key.value] || [])
let tm: any
watch([sel, search], () => { clearTimeout(tm); tm = setTimeout(() => store.load(cur.value.api, search.value), search.value ? 400 : 0) }, { immediate: true })
const label = (k: string) => k.charAt(0).toUpperCase() + k.slice(1)
</script>
<template>
  <div class="md:flex md:items-start md:justify-between">
    <div><h1 class="text-3xl font-bold">{{ t("muscles.title") }}</h1><p class="text-sm text-[#CDCBCA]">{{ t("muscles.hint") }}</p></div>
    <input v-model="search" placeholder="Search exercises…" class="hidden md:block bg-[#222] rounded-lg px-4 py-2 text-sm w-60">
  </div>
  <div class="md:grid md:grid-cols-[320px_1fr] gap-4 mt-4">
    <div class="relative card md:aspect-[680/540] aspect-[680/540] bg-transparent md:bg-[#141414]">
      <img src="/img/bodymap.png" alt="Front and back" class="w-full h-full object-contain select-none">
      <template v-for="m in MUSCLES" :key="m.key">
        <button v-for="(zn, i) in m.zones" :key="m.key + i" :aria-label="label(m.key)"
          class="absolute rounded-[50%] transition" :class="sel === m.key ? 'bg-[#ff2a28]/60 blur-[7px] pointer-events-auto' : 'hover:bg-[#D41514]/25'"
          :style="{ left: zn.x + '%', top: zn.y + '%', width: zn.w + '%', height: zn.h + '%' }" @click="sel = m.key" />
      </template>
    </div>
    <div>
      <div class="flex flex-wrap gap-2 mt-4 md:mt-0">
        <button v-for="m in MUSCLES" :key="m.key" class="rounded-full px-4 py-1.5 text-sm border border-[#333]"
          :class="sel === m.key ? 'bg-[#D41514] border-[#D41514] font-bold' : 'bg-[#111]'" @click="sel = m.key">{{ label(m.key) }}</button>
      </div>
      <div class="card mt-4 p-4 md:hidden flex justify-between bg-black"><b>{{ label(sel) }}</b><span class="text-xs text-[#CDCBCA]">{{ store.total[key] ?? '…' }} exercises ›</span></div>
      <p v-if="store.error" class="mt-4 text-sm text-[#D41514]">Couldn't load exercises. Try again.</p>
      <div class="grid grid-cols-2 xl:grid-cols-3 gap-3 mt-4">
        <NuxtLink v-for="e in list" :key="e.exerciseId" :to="`/exercise/${e.exerciseId}`" class="card p-3 bg-black">
          <div class="aspect-[4/3] rounded-lg bg-[#1d2027] overflow-hidden"><img :src="e.gifUrl" loading="lazy" :alt="e.name" class="w-full h-full object-contain bg-white"></div>
          <div class="font-bold mt-2 text-sm capitalize">{{ e.name }}</div>
          <div class="text-xs text-[#CDCBCA]">{{ label(sel) }} · {{ e.equipments?.[0] ?? '' }}</div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
