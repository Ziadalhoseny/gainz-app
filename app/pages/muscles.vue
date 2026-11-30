<script setup lang="ts">
import { MUSCLES } from '~/utils/muscles'
const { t } = useI18n()
const store = useCatalog()
const sel = ref((useRoute().query.m as string) || 'chest'); const search = ref('')
const cur = computed(() => MUSCLES.find(m => m.key === sel.value)!)
const effSearch = computed(() => search.value || cur.value.search || '')
const key = computed(() => cur.value.api + '|' + effSearch.value)
const list = computed(() => store.byMuscle[key.value] || [])
let tm: any
watch([sel, search], () => { clearTimeout(tm); tm = setTimeout(() => store.load(cur.value.api, effSearch.value), search.value ? 400 : 0) }, { immediate: true })
const online = ref(true)
onMounted(() => { online.value = navigator.onLine; addEventListener('online', () => online.value = true); addEventListener('offline', () => online.value = false) })
const bad = ref<Record<string, boolean>>({})
const retry = () => { store.error = ''; store.load(cur.value.api, effSearch.value) }
const { $tr } = useNuxtApp() as any
const label = (k: string) => $tr(k.charAt(0).toUpperCase() + k.slice(1))
</script>
<template>
  <div class="md:flex md:items-start md:justify-between">
    <div><h1 class="text-3xl font-bold">{{ t("muscles.title") }}</h1><p class="text-sm text-[#CDCBCA]">{{ t("muscles.hint") }}</p></div>
    <input v-model="search" :placeholder="$tr('Search exercises…')" class="hidden md:block bg-[#222] rounded-lg px-4 py-2 text-sm w-60">
  </div>
  <div class="md:grid md:grid-cols-[360px_1fr] gap-4 mt-4">
    <div class="card p-2 bg-[#141414] grid grid-cols-2 gap-1 self-start">
      <div v-for="f in (['front', 'back'] as const)" :key="f" class="relative aspect-[848/1264]">
        <img :src="`/img/char_${f}.png`" :alt="f + ' view'" class="w-full h-full select-none">
        <template v-for="m in MUSCLES" :key="m.key">
          <template v-for="(zn, i) in m.zones" :key="m.key + i">
            <button v-if="zn.f === f" :aria-label="label(m.key)" class="absolute rounded-[50%] transition"
              :class="sel === m.key ? 'bg-[#ff2a28]/80 blur-[14px]' : 'hover:bg-[#D41514]/25'"
              :style="{ left: zn.x + '%', top: zn.y + '%', width: zn.w + '%', height: zn.h + '%' }" @click="sel = m.key" />
          </template>
        </template>
      </div>
    </div>
    <div>
      <NuxtLink to="/favourites" class="inline-block mb-3 text-sm underline text-[#CDCBCA]">{{ $tr('Favourites ›') }}</NuxtLink>
      <div class="flex flex-wrap gap-2 mt-4 md:mt-0">
        <button v-for="m in MUSCLES" :key="m.key" class="rounded-full px-4 py-1.5 text-sm border border-[#333]"
          :class="sel === m.key ? 'bg-[#D41514] border-[#D41514] font-bold' : 'bg-[#111]'" @click="sel = m.key">{{ label(m.key) }}</button>
      </div>
      <div class="card mt-4 p-4 md:hidden flex justify-between bg-black"><b>{{ label(sel) }}</b><span class="text-xs text-[#CDCBCA]">{{ store.total[key] ?? '…' }} {{ $tr('exercises') }} ›</span></div>
      <div v-if="!online" class="card mt-4 p-4 bg-[#121212] !border-[#D41514] flex items-center justify-between gap-3">
        <div><b>{{ $tr('You are offline') }}</b><div class="text-xs text-[#CDCBCA]">{{ $tr('Logged sets are saved on this device.') }}</div></div>
        <button class="text-[#D41514] font-bold" @click="retry">{{ $tr('Retry') }}</button>
      </div>
      <div v-if="store.error" class="card mt-4 p-6 bg-[#121212] text-center">
        <div class="mx-auto w-14 h-14 rounded-full border-2 border-[#D41514] text-[#D41514] text-3xl grid place-items-center">!</div>
        <b class="block text-xl mt-3">{{ $tr('Could not load exercises') }}</b>
        <p class="text-sm text-[#CDCBCA] mt-1">{{ $tr('We could not reach the exercise library. Try again in a moment.') }}</p>
        <button class="btn-dark w-full mt-4 !border-[#CDCBCA]" @click="retry">{{ $tr('Try again') }}</button>
      </div>
      <div class="grid grid-cols-2 xl:grid-cols-3 gap-3 mt-4">
        <NuxtLink v-for="e in list" :key="e.exerciseId" :to="`/exercise/${e.exerciseId}`" class="card p-3 bg-black">
          <div class="aspect-[4/3] rounded-lg bg-[#1d2027] overflow-hidden relative"><FavHeart class="absolute top-0 end-0 z-10" :fav="{ id: e.exerciseId, name: e.name, gifUrl: e.gifUrl, muscle: sel }"/><img v-if="!bad[e.exerciseId]" :src="e.gifUrl" loading="lazy" :alt="e.name" class="w-full h-full object-contain bg-white" @error="bad[e.exerciseId] = true">
            <button v-else type="button" class="w-full h-full grid place-items-center text-xs text-[#CDCBCA]" @click.prevent="bad[e.exerciseId] = false">{{ $tr('GIF unavailable · Reload GIF') }}</button></div>
          <div class="font-bold mt-2 text-sm capitalize">{{ e.name }}</div>
          <div class="text-xs text-[#CDCBCA]">{{ label(sel) }} · {{ e.equipments?.[0] ?? '' }}</div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
