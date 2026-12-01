<script setup lang="ts">
import { useSession } from '~/stores/session'
import { accountStorage } from '~/utils/accountStorage'
const ses = useSession(); onMounted(() => ses.load())
const names = computed(() => [...new Map(ses.history.map(h => [h.exerciseId, h.name]))])
const selId = ref(''); const cur = computed(() => names.value.find(n => n[0] === selId.value) ?? names.value[0])
const range=ref(42);
const entries = computed(() => cur.value ? ses.history.filter(h => h.exerciseId === cur.value![0] && Date.now()-new Date(h.date).getTime()<=range.value*864e5).slice().sort((a,b) => new Date(b.date).getTime()-new Date(a.date).getTime()) : [])
const wk = computed(() => { const now = Date.now(); const out = Array(6).fill(0); for (const h of entries.value) { const w = Math.floor((now - new Date(h.date).getTime()) / (7 * 864e5)); if (w >= 0 && w < 6) out[5 - w] = Math.max(out[5 - w], ...h.sets.filter(x=>x.done&&!x.warmup).map(x => x.kg)) } return out as number[] })
const bar = (v: number) => { if (!v) return 0; const nz = wk.value.filter(x => x > 0); const hi = Math.max(...nz), lo = Math.min(...nz); return hi === lo ? 100 : 50 + 50 * (v - lo) / (hi - lo) }
const best = computed(() => Math.max(0, ...entries.value.flatMap(h => h.sets.filter(x=>x.done&&!x.warmup).map(x => x.kg))))
const gain = computed(() => { const a = entries.value.filter(h=>Date.now()-new Date(h.date).getTime()<42*864e5).slice().reverse(); return a.length > 1 ? best.value - Math.max(0,...a[0]!.sets.filter(s=>s.done&&!s.warmup).map(x => x.kg)) : 0 })
const working=(h:any)=>h.sets.filter((s:any)=>s.done&&!s.warmup)
const volumes=computed(()=>Array.from({length:8},(_,i)=>{const end=Date.now()-(7-i)*7*864e5;return ses.history.filter(h=>{const d=new Date(h.date).getTime();return d<=end&&d>end-7*864e5}).reduce((n,h)=>n+working(h).reduce((v:number,s:any)=>v+s.kg*s.reps,0),0)}))
const muscles=computed(()=>{const out:Record<string,{sets:number;volume:number}>={};for(const h of ses.history){const k=h.muscle||'Other';const x=out[k]||={sets:0,volume:0};x.sets+=working(h).length;x.volume+=working(h).reduce((n:number,s:any)=>n+s.kg*s.reps,0)}return Object.entries(out).filter(([,v])=>v.sets>0)})
const records=computed(()=>names.value.map(([id,name])=>{const rows=ses.history.filter(h=>h.exerciseId===id).flatMap(h=>working(h).map((s:any)=>({...s,date:h.date})));const top=rows.sort((a,b)=>b.kg-a.kg)[0];return {id,name,kg:top?.kg||0,date:top?.date,rm:Math.max(0,...rows.map(s=>Math.round(s.kg*(1+s.reps/30)*10)/10))}}))
const weights=ref<any[]>([]);onMounted(()=>{try{weights.value=JSON.parse(accountStorage.getItem('gainz_weight_history')||'[]')}catch{}})
const fd = (iso: string) => new Date(iso).toLocaleDateString(locale.value === 'ar' ? 'ar-EG' : 'en', { month: 'short', day: 'numeric' })
const { locale } = useI18n()
const pts = (id: string) => ses.history.filter(h => h.exerciseId === id).map(h => Math.max(...h.sets.map(s => s.kg)))
</script>
<template>
  <div class="page-head"><h1 class="text-3xl md:text-4xl font-extrabold max-md:-mt-4">{{ $t("progress.title") }}</h1>
  <p v-if="!names.length" class="text-sm text-[#CDCBCA]">{{ $tr('No data yet') }}</p></div>
  <div v-if="!names.length" class="empty-grid mt-4 md:grid md:grid-cols-[1.6fr_1fr] gap-4 items-stretch">
    <div class="card bg-[#121212] p-6 text-center">
      <div class="mx-auto w-[88px] h-[88px] rounded-full border-2 border-dashed border-[#D41514] text-[#D41514] text-4xl grid place-items-center">0</div>
      <b class="block text-2xl mt-4">{{ $tr('No workouts yet') }}</b>
      <p class="text-sm text-[#CDCBCA] mt-2">{{ $tr('Log your first workout and your progress chart will show up here.') }}</p>
      <NuxtLink to="/workout" class="btn-dark block mt-5 !border-[#CDCBCA]">{{ $tr('Start your first workout') }}</NuxtLink>
    </div>
    <div class="card bg-[#121212] p-5 text-center mt-4 md:mt-0">
      <b class="block">{{ $tr('History') }}</b>
      <p class="text-sm text-[#CDCBCA] mt-2">{{ $tr('Nothing logged. Finished sets will appear here.') }}</p>
    </div>
  </div>
  <template v-if="names.length">
    <div class="md:flex md:items-start md:justify-between">
      <p class="text-sm text-[#CDCBCA]/80 mt-2 md:-mt-1">{{ cur![1] }} · {{ $tr('last 6 weeks') }}</p>
      <div class="flex gap-2 mt-3 md:-mt-12 overflow-x-auto"><button v-for="[id, name] in names" :key="id" class="chip rounded-full px-4 py-1.5 text-sm whitespace-nowrap" :class="cur![0] === id ? 'bg-[#D41514] font-bold shadow-[0_0_12px_rgba(212,21,20,.6)]' : 'bg-black border border-[#222]'" @click="selId = id">{{ name }}</button></div>
    </div>
    <div class="progress-grid mt-4 md:grid md:grid-cols-[2fr_1fr] gap-4 items-stretch">
      <div class="card bg-[#121212] p-5">
        <div class="flex justify-between items-start"><div><div class="text-xs text-[#CDCBCA]/80">{{ $tr('Best weight') }}</div><div class="text-4xl font-extrabold text-[#D41514] mt-1">{{ best }} {{ $tr('kg') }}</div></div><span v-if="gain > 0" class="rounded-full bg-[#D41514] px-3 py-1.5 text-xs font-bold shadow-[0_0_12px_rgba(212,21,20,.6)]"><bdi dir="ltr">+{{ gain }}</bdi> {{ $tr('kg') }}</span></div>
        <div dir="ltr" class="grid grid-cols-6 gap-3 items-end h-40 md:h-52 mt-4"><div v-for="(v, i) in wk" :key="i" class="bg-[#D41514] rounded-t-md min-h-0" :style="{ height: bar(v) + '%' }"/></div>
        <div dir="ltr" class="grid grid-cols-6 gap-3 text-xs text-[#CDCBCA]/80 mt-2"><span v-for="n in 6" :key="n">W{{ n }}</span></div>
      </div>
      <div class="mt-4 md:mt-0 md:card md:bg-[#121212] md:p-4">
        <b>{{ $tr('History') }}</b>
        <div v-for="(h, i) in entries.slice(0, 4)" :key="i" class="flex justify-between items-center rounded-full md:rounded-lg bg-black md:bg-[#23262d] border border-[#222] md:border-0 px-4 py-3 mt-2 text-sm"><span>{{ fd(h.date) }}</span><b>{{ h.sets.length }} × {{ h.sets[0]?.reps }} · {{ Math.max(...h.sets.filter(x=>x.done&&!x.warmup).map(x => x.kg)) }} {{ $tr('kg') }}</b></div>
        <NuxtLink to="/history" class="btn-dark inline-block mt-4 border border-[#CDCBCA]/60 text-sm">{{ $tr('Workout history ›') }}</NuxtLink>
      </div>
    </div>
    <div class="flex gap-2 mt-5"><button v-for="r in [{days:7,label:'Week'},{days:42,label:'6 weeks'},{days:90,label:'3 months'}]" :key="r.days" class="btn-dark text-sm" :class="range===r.days?'!border-[#D41514]':''" @click="range=r.days">{{ $tr(r.label) }}</button></div><details class="card bg-[#111] p-5 mt-5"><summary class="font-bold cursor-pointer">{{ $tr('Training insights') }}</summary><h2 class="font-bold mt-4">{{ $tr('Weekly volume') }}</h2><div class="grid grid-cols-8 gap-2 mt-3 items-end h-40" dir="ltr"><div v-for="(v,i) in volumes" :key="i" class="text-center text-xs"><div class="bg-[#D41514] rounded-t" :style="{height:(v ? 20+100*v/Math.max(1,...volumes) : 0)+'px'}"/><span>{{ v }}</span><p>W{{ i+1 }}</p></div></div><h2 class="font-bold mt-4">{{ $tr('Muscle volume') }}</h2><p v-for="[m,v] in muscles" :key="m" class="text-sm mt-2">{{ $tr(m) }} · {{ v.sets }} {{ $tr('sets') }} · {{ v.volume }} {{ $tr('kg volume') }}</p><h2 class="font-bold mt-4">{{ $tr('Personal records') }}</h2><p v-for="r in records" :key="r.id" class="text-sm mt-2 capitalize">{{ r.name }} · {{ r.kg }} kg · {{ $tr('Estimated 1RM') }} {{ r.rm }} kg · {{ r.date ? fd(r.date) : '' }}</p><h2 class="font-bold mt-4">{{ $tr('Body weight') }}</h2><div v-if="weights.length" class="h-32 flex items-end gap-2 mt-3 overflow-x-auto" dir="ltr"><div v-for="(w,i) in weights.slice(-12)" :key="i" class="bg-[#D41514] min-w-6 flex-1 rounded-t" :style="{height:Math.max(10,100*w.weight/Math.max(...weights.map(x=>x.weight)))+'%'}" :title="w.date+' '+w.weight+' kg'"/></div><p v-if="!weights.length" class="text-sm mt-2">{{ $tr('No data yet') }}</p><p v-for="(w,i) in weights.slice(-12)" :key="i" class="text-sm mt-2">{{ fd(w.date) }} · {{ w.weight }} kg</p></details>
  </template>
</template>

<style scoped>
@media(min-width:768px){.progress-grid>.card{min-height:415px}.progress-grid>div:first-child>div.h-40{height:250px}}
@media(min-width:768px){.empty-grid{grid-template-columns:2fr 1fr}.empty-grid>.card{min-height:430px;display:flex;flex-direction:column;align-items:center;justify-content:center}.empty-grid>.card:last-child{position:relative}.empty-grid>.card:last-child>b{position:absolute;top:20px;left:20px}.empty-grid .btn-dark{width:auto;display:inline-block}.empty-grid>.card>p{max-width:370px}}
@media(max-width:767px){.empty-grid>.card:first-child{padding:40px 20px;min-height:365px;display:flex;flex-direction:column;justify-content:center}.empty-grid>.card:first-child>.btn-dark{padding-block:16px}.empty-grid>.card:last-child{padding:32px 20px;min-height:130px}}
</style>
