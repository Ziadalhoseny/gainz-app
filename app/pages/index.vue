<script setup lang="ts">
import { usePlan } from '~/stores/plan'
import { useSession } from '~/stores/session'
import { useCatalog } from '~/stores/catalog'
import { useToday } from '~/composables/useToday'
import { PRESETS } from '~/utils/presets'
const splitName = (id: string) => PRESETS.find(x => x.id === id)?.name || (id === 'custom' ? 'Mix (custom)' : id)
const { t, locale } = useI18n()
const plan = usePlan(); const ses = useSession(); const catalog = useCatalog()
onMounted(() => { plan.restore(); ses.load() })
const {day:today} = useToday()
const picked = computed(() => Object.values(today.value?.exercises || {}).flat())
const nextExercise = computed(() => { const id = picked.value[0]; if (!id) return null; return Object.values(catalog.byMuscle).flat().find((e:any) => e.exerciseId === id) as any })
const bestEntry = computed(() => [...ses.history].sort((a,b) => Math.max(0,...b.sets.filter(s=>s.done&&!s.warmup).map(s=>s.kg))-Math.max(0,...a.sets.filter(s=>s.done&&!s.warmup).map(s=>s.kg)))[0])
const startUrl = computed(() => !plan.active ? '/plan' : picked.value[0] ? '/workout/'+picked.value[0] : '/workout')
</script>
<template>
  <section dir="ltr" class="hero-grad hero-card rounded-3xl relative overflow-hidden h-[calc(100svh-32px)] min-h-[600px] md:h-auto md:min-h-[590px] p-6 md:p-10">
    <h1 v-if="locale !== 'ar'" class="md:hidden mt-12 max-w-[340px] text-[60px] font-extrabold leading-[1]"><span class="text-[#D41514]">{{ $tr('Train') }}</span> {{ $tr('in your') }} <span class="text-[#D41514]">{{ $tr('own') }}</span> <span class="text-[#D41514]">{{ $tr('way.') }}</span></h1>
    <h1 v-if="locale === 'ar'" dir="rtl" class="md:hidden mt-12 max-w-[340px] text-[60px] font-extrabold leading-[1.1]">تمرّن <span class="text-[#D41514]">بطريقتك.</span></h1>
    <div v-if="locale === 'ar'" dir="rtl" class="hidden md:block absolute left-12 top-[68px] text-[88px] font-extrabold leading-[1.2] text-[#D41514]">بطريقتك.</div>
    <div v-if="locale === 'ar'" dir="rtl" class="hidden md:block absolute right-12 top-[68px] text-[88px] font-extrabold leading-[1.2]">تمرّن</div>
    <div v-if="locale !== 'ar'" class="hidden md:block absolute start-12 top-[68px] text-[118px] font-extrabold leading-[.95]"><span class="text-[#D41514]">{{ $tr('Train') }}</span><br>{{ $tr('in') }}</div>
    <div v-if="locale !== 'ar'" class="hidden md:block absolute end-12 top-[68px] text-end text-[118px] font-extrabold leading-[.95]">{{ $tr('your') }}<br><span class="text-[#D41514]">{{ $tr('own') }}</span><br><span class="text-[#D41514]">{{ $tr('way.') }}</span></div>
    <div class="hidden md:block absolute w-[594px] h-[594px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D41514]/85 pointer-events-none" style="left:58.6%;top:307px;-webkit-mask-image:linear-gradient(to bottom,#000 210px,transparent 300px);mask-image:linear-gradient(to bottom,#000 210px,transparent 300px)"/>
    <div class="hidden md:block absolute w-[738px] h-[738px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D41514]/55 pointer-events-none" style="left:58.6%;top:307px;-webkit-mask-image:linear-gradient(to bottom,#000 282px,transparent 372px);mask-image:linear-gradient(to bottom,#000 282px,transparent 372px)"/>
    <div class="md:hidden absolute w-[360px] h-[360px] left-[59%] top-[469px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D41514]/85 pointer-events-none" style="-webkit-mask-image:linear-gradient(to bottom,#000 91px,transparent 151px);mask-image:linear-gradient(to bottom,#000 91px,transparent 151px)"/>
    <div class="md:hidden absolute w-[478px] h-[478px] left-[59%] top-[469px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D41514]/60 pointer-events-none" style="-webkit-mask-image:linear-gradient(to bottom,#000 150px,transparent 210px);mask-image:linear-gradient(to bottom,#000 150px,transparent 210px)"/>
    <div class="absolute left-1/2 -translate-x-1/2 bottom-[200px] md:bottom-4 w-[360px] h-[400px] md:w-[420px] md:h-[520px] pointer-events-none" style="background:radial-gradient(closest-side,rgba(255,40,40,.6),transparent)"/>
    <img src="/img/char_home.png" alt="" class="absolute bottom-[233px] md:bottom-[40px] left-1/2 -translate-x-1/2 h-[min(38svh,333px)] md:h-[540px] pointer-events-none">
    <div :dir="locale==='ar'?'rtl':'ltr'" class="absolute left-5 md:left-10 bottom-[104px] md:bottom-6 right-5 md:right-auto md:max-w-sm">
      <p class="text-sm text-[#CDCBCA] mb-4">{{ t('home.sub') }}</p>
      <NuxtLink  :to="startUrl" class="btn-dark block md:inline-block text-center">{{ plan.active ? t('home.start') : $tr('Build your plan') }}<span v-if="plan.active" class="md:hidden"> · {{ $tr(today?.name || 'Workout') }}</span></NuxtLink>
    </div>
    <div class="hidden md:block absolute right-10 bottom-8 text-right" :dir="locale==='ar'?'rtl':'ltr'"><div class="text-xs text-[#CDCBCA]">{{ $tr('Today') }}</div><div class="text-2xl font-bold">{{ $tr(today?.name || 'Workout') }}</div><div class="text-xs text-[#CDCBCA]">{{ today?.muscles.map((m: string)=>$tr(m)).join(' · ') }}</div></div>
  </section>
  <div class="grid md:grid-cols-3 gap-3 mt-4">
    <NuxtLink to="/plan" class="card p-4"><div class="text-xs text-[#CDCBCA]">{{ $tr('Current plan') }}</div><div class="font-bold">{{ $tr(splitName(plan.liveSplit)) }}</div><div class="text-xs text-[#CDCBCA]">{{ $tr(plan.livePeriod.charAt(0).toUpperCase()+plan.livePeriod.slice(1)) }}</div></NuxtLink>
    <NuxtLink :to="startUrl" class="card p-4"><div class="text-xs text-[#CDCBCA]">{{ $tr('Next up') }}</div><div class="font-bold capitalize">{{ nextExercise?.name || $tr(today?.name || 'Workout') }}</div><div class="text-xs text-[#CDCBCA]">{{ today?.muscles.map((m: string)=>$tr(m)).join(' · ') }}</div></NuxtLink>
    <NuxtLink to="/progress" class="card p-4"><div class="text-xs text-[#CDCBCA]">{{ bestEntry?.name || $tr('Best weight') }}</div><div class="font-bold text-[#D41514]">{{ bestEntry ? Math.max(0,...bestEntry.sets.filter(s=>s.done&&!s.warmup).map(s=>s.kg))+' '+$tr('kg') : $tr('No data yet') }}</div></NuxtLink>
  </div>
</template>

<style scoped>
@media(max-width:767px){section{border-radius:0;margin:-56px -16px 0;height:100svh;padding:24px;min-height:720px}section h1{margin-top:43px;font-size:59.5px}section>img{bottom:253px;height:38.6svh}section>div:last-of-type{bottom:147px}section>div:has(>.btn-dark){bottom:147px}section .btn-dark{min-height:56px;display:flex;align-items:center;justify-content:center}}
</style>
