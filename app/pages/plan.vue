<script setup lang="ts">
import { usePlan } from '~/stores/plan'
import { PRESETS } from '~/utils/presets'
import { MUSCLES } from '~/utils/muscles'
const plan = usePlan()
const adding = ref<number | null>(null)
const all = ref(false) // mobile: expand the list to all presets (frame 3b)
const cap = (s: string) => s
const free = (i: number) => MUSCLES.map(m => m.key.charAt(0).toUpperCase() + m.key.slice(1)).filter(m => !plan.days[i]!.muscles.includes(m))
</script>
<template>
  <PlanLeaveGuard/>
  <div class="page-head plan-header flex items-start justify-between md:mt-1" :class="{ 'all-open': all }">
    <div><div class="text-xs text-[#CDCBCA]">{{ $tr('Step 3 of 4') }}</div><h1 class="text-3xl md:text-[34px] font-extrabold max-md:hidden">{{ $tr('Build your plan') }}</h1><h1 class="text-3xl font-extrabold md:hidden">{{ $tr('Choose your system') }}</h1><button type="button" class="md:hidden text-sm text-[#CDCBCA]/80 mt-2 text-start" @click="all = !all">{{ all ? $tr('9 presets · all day counts') : $tr('9 options · scroll for more') }}</button></div>
    <NuxtLink to="/plan-exercises" class="btn-dark hidden md:block">{{ $tr('Next: pick exercises') }}</NuxtLink>
  </div>
  <div class="plan-progress h-1 bg-[#333] rounded mt-4" :class="{ 'all-open': all }"><div class="h-1 bg-[#D41514] rounded w-3/4"/></div>
  <div class="plan-columns md:grid md:grid-cols-2 gap-4 mt-4 md:mt-[29px]" :class="{ 'all-open': all }">
    <div class="card p-4 bg-black max-h-[420px] max-md:max-h-none plan-scroll overflow-y-auto max-md:!border-0 max-md:!p-0" :class="all ? 'is-all' : 'max-md:h-[20.3rem]'">
      <div class="flex justify-between mb-3 max-md:hidden items-center"><b class="text-[17px]">{{ $tr('Training system') }}</b><span class="text-[13px] text-[#CDCBCA]">{{ $tr('9 options · scroll') }}</span></div>
      <button v-for="p in PRESETS" :key="p.id" class="w-full text-start rounded-xl p-3 mb-2 border flex justify-between items-center transition hover:border-[#D41514]/60" :class="plan.split === p.id ? 'border-[#D41514] bg-[#140505]' : 'border-[#262626] bg-black'" @click="plan.setSplit(p.id)">
        <span><b class="block">{{ $tr(p.name) }}</b><span class="text-xs text-[#CDCBCA]">{{ $tr(p.sub) }}</span></span>
        <span class="w-4 h-4 rounded-full border border-[#888] grid place-items-center"><span v-if="plan.split === p.id" class="w-2 h-2 rounded-full bg-[#D41514]"/></span>
      </button>
    </div>
    <div class="mt-4 md:mt-0 space-y-3" :class="all && 'max-md:hidden'">
      <div v-for="(d, i) in plan.days" :key="i" class="card p-4 bg-black max-md:!bg-transparent max-md:!border-0 max-md:!p-0 max-md:!shadow-none" :class="i > 0 ? 'max-md:hidden' : ''">
        <b>{{ $tr('Day') }} {{ i + 1 }} · {{ $tr(d.name) }}<span class="md:hidden">&nbsp;{{ $tr('muscles') }}</span></b>
        <div class="muscle-chips flex flex-wrap gap-2 mt-3 md:mt-[10px]">
          <button v-for="m in d.muscles" :key="m" class="chip bg-[#D41514] rounded-full px-3 py-1 text-sm font-semibold md:!px-[16px] md:!py-[9px] md:!text-[15px]" :aria-label="$tr('Remove') + ' ' + $tr(m)" @click="plan.removeMuscle(i, m)">{{ $tr(m) }}</button>
          <button class="chip max-md:hidden rounded-full px-3 py-1 text-sm border border-[#444] md:!px-[16px] md:!py-[9px] md:!text-[15px]" @click="adding = adding === i ? null : i">{{ $tr('+ Add') }}</button>
        </div>
        <div v-if="adding === i" class="flex flex-wrap gap-2 mt-2">
          <button v-for="m in free(i)" :key="m" class="chip rounded-full px-3 py-1 text-xs border border-[#444]" @click="plan.addMuscle(i, m)">{{ $tr(m) }}</button>
        </div>
      </div>
      <div class="max-md:hidden flex items-center gap-3 text-sm"><span class="text-[#CDCBCA]">{{ $tr('Days') }}</span>
        <button class="btn-dark !py-1 !px-3" @click="plan.setCount(plan.days.length - 1)">−</button><b>{{ plan.days.length }}</b>
        <button class="btn-dark !py-1 !px-3" @click="plan.setCount(plan.days.length + 1)">+</button></div>
  <div class="flex gap-2 max-md:hidden">
    <button v-for="p in ['day', 'week', 'month']" :key="p" class="chip rounded-full px-4 py-1.5 text-sm border border-[#333] capitalize" :class="plan.period === p ? 'bg-[#D41514] border-[#D41514] font-bold' : 'bg-[#111]'" @click="plan.period = p as any">{{ $tr(p.charAt(0).toUpperCase() + p.slice(1)) }}</button>
  </div>

    </div>
  </div>
  <NuxtLink to="/plan-exercises" class="btn-dark md:hidden block text-center mt-[23px] !py-[13px]">{{ $tr('Next: pick exercises') }}</NuxtLink>
</template>

<style scoped>
@media(min-width:768px){.plan-columns{grid-template-columns:0.82fr 1fr}.plan-columns>div:last-child>.card{min-height:127px}.plan-columns>div:last-child>.card>b{font-size:17px}.plan-scroll{margin-top:-3px;max-height:516px;padding:20px 9px 20px 20px}.plan-scroll::-webkit-scrollbar{width:28px}.plan-scroll::-webkit-scrollbar-track{background:#1c1c1c;background-clip:padding-box;border-right:23px solid transparent;margin:20px 0}.plan-scroll::-webkit-scrollbar-thumb{background:#D41514;background-clip:padding-box;border-right:23px solid transparent;border-radius:0}.plan-scroll>button{background:#111;border-color:#262626;border-radius:14px;padding:0 20px;min-height:72px;margin-bottom:10px}.plan-scroll>button.border-\[\#D41514\]{background:#0b0b0b;border:2px solid #D41514;box-shadow:0 0 10px rgba(212,21,20,.35)}.plan-scroll>button b{font-size:16.5px}.plan-scroll>button .text-xs{font-size:14px;color:#8d8d8d;display:block;margin-top:-4px;line-height:1.2}.plan-scroll>div:first-child span{font-size:14px!important}}
@media (max-width: 767px) {
.plan-header{padding-top:52px;position:relative}.plan-progress{position:absolute;top:90px;inset-inline:16px;margin:0}.plan-header>div>div:first-child{position:absolute;top:0;font-size:12px}.muscle-chips{max-width:310px}.muscle-chips>button{padding:8px 18px;font-size:16px}
  .plan-scroll { overflow-y: auto; padding-inline-end: 10px !important; scrollbar-width: thin; scrollbar-color: #D41514 transparent;
    -webkit-mask-image: linear-gradient(#000 86%, transparent 100%); mask-image: linear-gradient(#000 86%, transparent 100%); }
  .plan-scroll.is-all { -webkit-mask-image: none; mask-image: none; overflow: visible; padding-inline-end: 0 !important }
  .plan-scroll button { padding: 12px 12px; margin-bottom: 8px; border-radius: 11px; line-height: 1.2 }
  .plan-scroll button b { font-size: 14.5px }
  .plan-scroll button .text-xs { font-size: 11px }
  .plan-header.all-open { padding-top: 43px } .plan-progress.all-open { top: 83px } .plan-columns.all-open { margin-top: 8px !important }
  .plan-scroll.is-all button .text-xs { line-height: 1.15 }
  .plan-scroll.is-all button { padding: 4px 17px; min-height: 46.5px; margin-bottom: 3.9px; border-radius: 11px; font-size: 10px; line-height: 1.15 }
  .plan-scroll.is-all button b { font-size: 15.3px; line-height: 1.2 }
  .plan-scroll.is-all button .text-xs { font-size: 11.5px }
  .plan-scroll.is-all button > span:last-child { transform: scale(1) }
}
</style>
