<script setup lang="ts">
import { useCatalog } from '~/stores/catalog'
import { useFavs } from '~/stores/favs'
import { MUSCLES } from '~/utils/muscles'
import { groupByEquipment } from '~/utils/equipment'
const { t } = useI18n()
const store = useCatalog()
const favs = useFavs(); onMounted(() => { if (!favs.list.length) favs.load() })
const favFirst = (a: any, b: any) => Number(favs.has(b.exerciseId)) - Number(favs.has(a.exerciseId))
const sel = ref(MUSCLES.some(m=>m.key===useRoute().query.m)?String(useRoute().query.m):'chest'); const search = ref('')
const cur = computed(() => MUSCLES.find(m => m.key === sel.value)!)
const effSearch = computed(() => search.value || cur.value.search || '')
const key = computed(() => cur.value.api + '|' + effSearch.value)
const allKey = computed(() => key.value + '|all')
const list = computed(() => [...(store.byMuscle[allKey.value] || [])].sort(favFirst))
// Equipment-grouped sections, collapsed by default, tap to expand.
const groups = computed(() => groupByEquipment(list.value))
const openEq = ref<string | null>(null)
const toggleEq = (g: string) => { openEq.value = openEq.value === g ? null : g }
watch(sel, () => { openEq.value = null })
// Tapping a muscle (chip or figure) must visibly open its list: auto-expand the first
// equipment group once loaded and scroll the list into view.
const listCard = ref<HTMLElement | null>(null)
const tapped = ref(false)
function pickMuscle(k: string) { tapped.value = true; sel.value = k }
watch(groups, (g) => { if (tapped.value && g.length) { tapped.value = false; openEq.value = g[0]!.name; nextTick(() => listCard.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })) } })
let tm: any
watch([sel, search], () => { if (search.value) return; clearTimeout(tm); tm = setTimeout(() => store.loadAll(cur.value.api, effSearch.value), 0) }, { immediate: true })
const online = ref(true)
const setOnline=()=>online.value=navigator.onLine;onMounted(()=>{setOnline();addEventListener('online',setOnline);addEventListener('offline',setOnline)});onBeforeUnmount(()=>{removeEventListener('online',setOnline);removeEventListener('offline',setOnline)})
const bad = ref<Record<string, boolean>>({})
const retry = () => { store.error = ''; store.loadAll(cur.value.api, effSearch.value) }
const { $tr } = useNuxtApp() as any
const errView = computed(() => !q.value && (!online.value || !!store.error))
const grp = ref('All'); const eq = ref('All'); const descending = ref(false)
const GROUPS: Record<string, string[]> = { Chest: ['pectorals'], Back: ['latissimus', 'lats', 'upper back', 'spine', 'traps', 'levator scapulae'], Shoulders: ['delt'], Arms: ['biceps', 'triceps', 'forearms'], Legs: ['quadriceps', 'quads', 'hamstrings', 'glutes', 'calves', 'abductors', 'adductors'], Core: ['abs','abdominals','obliques','core'] }
const EQS = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight']
const q = computed(() => search.value.trim())
const sres = computed(() => {
  const l: any[] = store.byMuscle['|' + q.value] || []
  return l.filter(e => (grp.value === 'All' || (e.targetMuscles || []).some((t: string) => GROUPS[grp.value]!.some(g => t.toLowerCase().includes(g)))) && (eq.value === 'All' || (e.equipments || []).some((x: string) => x.toLowerCase().includes(eq.value.toLowerCase().replace('bodyweight', 'body weight')) || x.toLowerCase().includes(eq.value.toLowerCase()) || (eq.value==='Machine' && /leverage|smith|sled/.test(x))))).sort((a, b) => favFirst(a, b) || a.name.localeCompare(b.name) * (descending.value ? -1 : 1))
})
watch(q, v => { if (v) { clearTimeout(tm); tm = setTimeout(() => store.load('', v), 400) } })
onMounted(() => { const d = useRoute().query.q; if (d) { search.value = String(d); store.load('', String(d)) } })
const label = (k: string) => $tr(k.charAt(0).toUpperCase() + k.slice(1))
</script>
<template>
  <div class="page-head md:flex md:items-start md:justify-between max-md:-mt-4">
    <div><h1 class="text-3xl md:text-4xl font-extrabold">{{ t("muscles.title") }}</h1><p class="text-sm text-[#CDCBCA]/80">{{ q ? $tr('Search by name and filter by equipment') : errView ? $tr('Something went wrong') : t("muscles.hint") }}</p></div>
    <input v-if="!q && !errView" v-model="search" :placeholder="$tr('Search exercises…')" class="mt-3 md:mt-0 w-full md:w-60 bg-[#21242c] rounded-lg px-4 py-2.5 text-sm">
  </div>
  <div v-if="q" class="search-view mt-4">
    <div class="card bg-[#111] p-4">
      <div class="relative"><input v-model="search" autofocus :placeholder="$tr('Search exercises…')" class="w-full bg-[#21242c] rounded-lg px-4 py-3 font-medium"><button class="absolute end-4 top-1/2 -translate-y-1/2 text-[#CDCBCA]" :aria-label="$tr('Clear')" @click="search = ''">×</button></div>
      <div class="text-sm text-[#CDCBCA]/80 mt-4">{{ $tr('Muscle') }}</div>
      <div class="flex gap-2 mt-2 overflow-x-auto md:flex-wrap"><button v-for="g in ['All', ...Object.keys(GROUPS)]" :key="g" class="chip rounded-full px-4 py-1.5 text-sm border whitespace-nowrap" :class="grp === g ? 'bg-[#D41514] border-[#D41514] font-bold' : 'border-[#444] bg-[#111]'" @click="grp = g">{{ $tr(g) }}</button></div>
      <div class="text-sm text-[#CDCBCA]/80 mt-4">{{ $tr('Equipment') }}</div>
      <div class="flex gap-2 mt-2 overflow-x-auto md:flex-wrap"><button v-for="g in ['All', ...EQS]" :key="g" class="chip rounded-full px-4 py-1.5 text-sm border whitespace-nowrap" :class="eq === g ? 'bg-[#D41514] border-[#D41514] font-bold' : 'border-[#444] bg-[#111]'" @click="eq = g">{{ $tr(g) }}</button></div>
    </div>
    <div class="flex justify-between text-sm text-[#CDCBCA]/80 mt-4"><span>{{ store.loading && !sres.length ? $tr('Loading…') : sres.length + ' ' + $tr('results for') + ' "' + q + '"' }}</span><button @click="descending = !descending">{{ $tr(descending ? 'Sort: Z to A' : 'Sort: A to Z') }}</button></div>
    <p v-if="!store.loading && !sres.length" class="text-center text-[#CDCBCA] mt-8">{{ $tr('No exercises found') }}</p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
      <NuxtLink v-for="e in sres" :key="e.exerciseId" :to="`/exercise/${e.exerciseId}`" class="card bg-black p-3 flex md:block items-center gap-3">
        <div class="w-16 h-12 md:w-full md:h-auto md:aspect-[3/1] shrink-0 rounded-lg bg-white overflow-hidden relative"><img :src="e.gifUrl" loading="lazy" :alt="e.name" class="w-full h-full object-contain"></div>
        <div class="flex-1 md:mt-2 flex items-center md:items-end justify-between gap-2"><div><div class="font-bold capitalize">{{ e.name }}</div><div class="text-xs text-[#CDCBCA] capitalize">{{ $tr(e.equipments?.[0] ?? e.equipment ?? '') }}</div></div><FavHeart :fav="{ id: e.exerciseId, name: e.name, gifUrl: e.gifUrl, muscle: e.targetMuscles?.[0] }"/></div>
      </NuxtLink>
    </div>
  </div>
  <div v-else-if="errView" class="error-view mt-4">
    <div class="card bg-[#121212] !border-[#D41514] px-4 py-3 flex items-center gap-3">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#CDCBCA" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 22 20H2z"/><path d="M12 10v4M12 17v.5"/></svg>
      <div class="flex-1"><b class="block text-sm">{{ !online ? $tr('You are offline') : $tr('Something went wrong') }}</b><div class="text-xs text-[#CDCBCA]/80">{{ !online ? $tr('Check your connection. Your logged sets are saved on this device.') : $tr('We could not reach the exercise library. Try again in a moment.') }}</div></div>
      <button class="text-[#D41514] font-bold md:border md:border-[#CDCBCA] md:rounded-full md:px-4 md:py-1 md:text-white" @click="retry">{{ $tr('Retry') }}</button>
    </div>
    <div class="mt-4 space-y-4 md:space-y-0 md:grid md:grid-cols-[1fr_1fr] md:gap-4">
      <div class="card p-6 bg-[#121212] text-center">
        <div class="mx-auto w-14 h-14 rounded-full border-2 border-[#D41514] text-[#D41514] text-3xl grid place-items-center">!</div>
        <b class="block text-xl mt-3">{{ $tr('Could not load exercises') }}</b>
        <p class="text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('We could not reach the exercise library. Try again in a moment.') }}</p>
        <button class="btn-dark w-full md:w-auto md:px-6 mt-4 !border-[#CDCBCA]" @click="retry">{{ $tr('Try again') }}</button>
      </div>
      <div class="card p-6 bg-[#121212] text-center"><b>{{ $tr('Exercise media') }}</b><p class="text-sm text-[#CDCBCA] mt-3">{{ $tr("GIFs can't load offline. Reconnect to load exercise media.") }}</p></div>
    </div>
  </div>
  <div v-else class="md:grid md:grid-cols-[540px_1fr] gap-4 mt-4">
    <div class="grid grid-cols-2 gap-0 self-start max-md:-mx-3">
      <div v-for="f in (['front', 'back'] as const)" :key="f" class="relative aspect-[848/1264]">
        <img :src="`/img/char_${f}.png`" :alt="f + ' view'" class="w-full h-full select-none">
        <template v-for="m in MUSCLES" :key="m.key">
          <template v-for="(zn, i) in m.zones" :key="m.key + i">
            <button v-if="zn.f === f" :aria-label="label(m.key)" class="absolute rounded-[50%] transition hover:bg-[#D41514]/25"
              :style="{ left: zn.x + '%', top: zn.y + '%', width: zn.w + '%', height: zn.h + '%' }" @click="pickMuscle(m.key)" />
          </template>
        </template>
      </div>
    </div>
    <div>
      <NuxtLink to="/favourites" class="btn-dark inline-block text-sm !py-2 !px-4 border-[#CDCBCA]/60 mb-3 max-md:mt-2">{{ $tr('Favourites ›') }}</NuxtLink>
      <div class="flex flex-wrap gap-2 mt-4 md:mt-0">
        <button v-for="m in MUSCLES" :key="m.key" class="chip rounded-full px-4 py-1.5 text-sm border border-[#333]"
          :class="[['front delts','side delts','rear delts','forearms'].includes(m.key) ? 'max-md:hidden' : '', sel === m.key ? 'bg-[#D41514] border-[#D41514] font-bold' : 'bg-[#111]']" @click="pickMuscle(m.key)">{{ label(m.key) }}</button>
      </div>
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
      <div ref="listCard" class="card mt-4 p-3 bg-black">
        <div class="flex justify-between items-center px-1 pt-1"><b>{{ label(sel) }}</b><span class="text-xs text-[#CDCBCA]">{{ store.total[allKey] ?? '…' }} {{ $tr('exercises') }}</span></div>
        <p v-if="store.loading && !list.length" class="animate-pulse text-[#CDCBCA] mt-3 px-1 pb-1">{{ $tr('Loading exercises…') }}</p>
        <p v-if="!store.loading && !list.length && !store.error" class="text-[#CDCBCA] mt-3 px-1 pb-1">{{ $tr('No exercises found') }}</p>
        <div v-for="g in groups" :key="g.name">
          <button type="button" class="eq-row" @click="toggleEq(g.name)"><b>{{ $tr(g.name) }}</b><span class="font-extrabold" :style="openEq===g.name?'color:#D41514':'color:#CDCBCA'">{{ openEq===g.name ? '⌃' : '›' }}</span></button>
          <div v-if="openEq===g.name" class="grid grid-cols-2 xl:grid-cols-3 gap-3 mt-2 mb-2">
            <NuxtLink v-for="e in g.items" :key="e.exerciseId" :to="`/exercise/${e.exerciseId}`" class="card p-3 bg-black">
              <div class="aspect-[4/3] rounded-lg bg-[#1d2027] overflow-hidden relative"><FavHeart class="absolute top-0 end-0 z-10" :fav="{ id: e.exerciseId, name: e.name, gifUrl: e.gifUrl, muscle: sel }"/><img v-if="!bad[e.exerciseId]" :src="e.gifUrl" loading="lazy" :alt="e.name" class="w-full h-full object-contain bg-white" @error="bad[e.exerciseId] = true">
                <button v-else type="button" class="w-full h-full grid place-items-center text-xs text-[#CDCBCA]" @click.prevent="bad[e.exerciseId] = false">{{ $tr('GIF unavailable · Reload GIF') }}</button></div>
              <div class="font-bold mt-2 text-sm capitalize">{{ e.name }}</div>
              <div class="text-xs text-[#CDCBCA]">{{ label(sel) }} · {{ $tr(e.equipments?.[0] ?? '') }}</div>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.eq-row{display:flex;align-items:center;justify-content:space-between;width:100%;padding:9px 4px;border-bottom:1px solid #232323;font-size:14px;cursor:pointer;text-align:start}
@media(min-width:768px){.error-view>div:first-child{min-height:88px}.error-view>div:last-child>.card{min-height:330px;display:flex;flex-direction:column;align-items:center;justify-content:center}.error-view>div:last-child>.card p{max-width:330px}.error-view>div:last-child>.card>div:first-child{margin-inline:auto}}
@media(max-width:767px){.search-view>div.card{background:none;border:0;padding:0}.search-view>div.grid>a{min-height:72px}}
</style>
