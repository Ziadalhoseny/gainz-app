<script setup lang="ts">
import { useSession } from '~/stores/session'
import { useToday } from '~/composables/useToday'
import { accountStorage } from '~/utils/accountStorage'
const route = useRoute(); const id = route.params.id as string
const ses = useSession(); const loaded=ref(false); onMounted(() => {ses.load();resumed.value=!!ses.draft[id]?.some(s=>s.done);loaded.value=true})
const { data, error } = await useExercise(id)
const ex = computed(() => data.value?.data)
const rows = computed(() => ex.value && loaded.value && !saved.value ? ses.rows(id) : [])
const saved = ref(false); const summary = ref<any>(null);const saveError=ref(false); const resumed = ref(false); const showOptions = ref(false); const gifs = ref(false);const gifsReady = ref(false);const swapping=ref(false);const swapQuery=ref('');const swapResults=ref<any[]>([]);async function searchSwap(){try{const r:any=await $fetch('/api/exercises',{query:{search:swapQuery.value}});swapResults.value=r.data}catch{swapResults.value=[]}}
onMounted(() => { try { const prefs=JSON.parse(accountStorage.getItem('gainz_prefs')||'{}');gifs.value=prefs.gifs!==false }catch{ gifs.value=true } gifsReady.value=true });
watch(() => [ses.draft,ses.notes],()=>ses.persistDraft(),{deep:true}); const setNo = ref(1); const rt = ref<any>(null)
const {day:today}=useToday();const sequence=computed(()=>Object.values(today.value?.exercises||{}).flat());const nextId=computed(()=>{const pos=sequence.value.indexOf(id);return pos>=0?sequence.value[pos+1]:null})
function toggle(r: any, i: number) { r.done = !r.done; if (r.done) { setNo.value = i + 1; rt.value?.start() } }
function save() { summary.value = ses.finish(id, ex.value.name, ex.value.targetMuscles?.[0], today.value?.name); saved.value=!!summary.value;saveError.value=!saved.value;if(saved.value&&!nextId.value)ses.endSession();if(saved.value){rt.value?.stop();window.scrollTo({top:0,behavior:'smooth'})} }
</script>
<template>
  <p v-if="error" class="mt-4 text-[#D41514]">{{ $tr('Couldn\'t load this exercise.') }}</p>
  <div v-else-if="ex" class="workout-screen" :class="{ resting: rt?.active }">
    <div class="flex items-start justify-between gap-3">
      <div><NuxtLink :to="`/exercise/${id}`" class="back-link capitalize">‹ {{ $tr(ex.targetMuscles?.[0] ?? '') }} · {{ $tr(ex.equipments?.[0] ?? '') }}</NuxtLink>
        <h1 class="text-3xl md:text-4xl font-extrabold capitalize leading-tight">{{ ex.name }}</h1></div>
      <div class="flex items-center gap-3"><FavHeart :fav="{ id, name: ex.name, gifUrl: ex.gifUrl, muscle: ex.targetMuscles?.[0] }"/>
        <button v-if="!saved" class="hidden md:block btn-dark border border-[#CDCBCA]/50" @click="save">{{ $tr('Finish exercise') }}</button></div>
    </div>
    <div v-if="resumed" class="card p-4 mt-4 bg-[#111]"><b>{{ $tr('Unfinished exercise') }}</b><div class="flex gap-3 mt-2"><button class="btn-dark" @click="resumed=false">{{ $tr('Resume') }}</button><button class="btn-dark" @click="ses.discard(id);resumed=false">{{ $tr('Discard') }}</button></div></div>
    <div v-if="gifsReady&&!gifs&&!saved" class="text-sm text-[#CDCBCA] mt-3">{{ $tr('Exercise GIFs are turned off in Settings.') }}</div><div v-if="summary" class="card p-4 mt-4 bg-[#111]"><b>{{ $tr('Workout saved') }}</b><p>{{ summary.duration }} {{ $tr('sec') }} · {{ summary.sets }} {{ $tr(summary.sets===1?'set':'sets') }} · {{ summary.volume }} {{ $tr('kg volume') }} · {{ summary.muscle }}</p><b v-if="summary.pr" class="text-[#D41514]">{{ $tr('New personal record') }}</b><NuxtLink v-if="nextId" :to="`/workout/${nextId}`" class="btn-dark inline-block mt-3">{{ $tr('Next exercise') }}</NuxtLink><NuxtLink to="/progress" class="btn-dark inline-block text-sm !py-2 !px-4 border-[#CDCBCA]/60 mt-3">{{ $tr('Progress') }} ›</NuxtLink></div>
    <NuxtLink v-if="nextId&&!saved" :to="`/workout/${nextId}`" class="btn-dark inline-block text-sm !py-2 !px-4 border-[#CDCBCA]/60 mt-3">{{ $tr('Skip to next exercise') }}</NuxtLink><p v-if="saveError" class="text-[#ff6b6a] mt-3">{{ $tr('Complete at least one set before finishing.') }}</p><div v-if="swapping" class="card p-4 bg-[#111] mt-3"><form @submit.prevent="searchSwap" class="flex gap-2"><input v-model="swapQuery" class="bg-[#23262d] rounded p-2 min-w-0 flex-1" :placeholder="$tr('Search exercises…')"><button class="btn-dark">{{ $tr('Search') }}</button></form><NuxtLink v-for="e in swapResults" :key="e.exerciseId" :to="`/workout/${e.exerciseId}`" class="block p-3 border-b border-[#333] capitalize transition hover:text-[#D41514]">{{ e.name }}</NuxtLink></div><div class="workout-grid">
      <div class="workout-media">
        <RestTimer ref="rt" :set-no="setNo" />
        <div v-show="!rt?.active" class="exercise-gif rounded-2xl bg-white overflow-hidden flex items-center justify-center"><GifImg v-if="gifs" :src="ex.gifUrl" :alt="ex.name" class="w-full max-h-[330px] object-contain"/></div>
        <div v-show="!rt?.active" class="flex flex-wrap gap-2 mt-4"><span v-for="(m, i) in [...(ex.targetMuscles || []), ...(ex.secondaryMuscles || [])].slice(0, 4)" :key="m" class="rounded-full px-4 py-1.5 text-sm font-bold capitalize" :class="i === 0 ? 'bg-[#D41514]' : 'bg-[#111] border border-[#333] font-normal'">{{ $tr(m) }}</span></div>
        <div v-show="!rt?.active" class="how-to card bg-[#141010] p-4 mt-4"><div class="font-bold">{{ $tr('How to') }}</div>
          <ol class="mt-2 space-y-1.5 text-sm text-[#CDCBCA]"><li v-for="(st, i) in ex.instructions" :key="i" class="border-b border-[#2a2020] pb-1.5 last:border-0">{{ Number(i) + 1 }}. {{ st.replace(/^Step:\d+\s*/, '') }}</li></ol></div>
        <div v-if="rt?.active && ses.last(id)" class="last-time card bg-[#141010] p-5 mt-4"><b>{{ $tr('Last time') }}</b><p class="text-sm text-[#CDCBCA] mt-1">{{ ses.last(id)!.sets.length }} × {{ ses.last(id)!.sets[0]?.reps }} · {{ ses.last(id)!.sets[0]?.kg }} {{ $tr('kg') }}</p></div>
      </div>
      <div class="log-panel card bg-[#111] p-5">
          <b class="text-lg">{{ $tr('Log today') }}</b>
          <div class="grid grid-cols-[28px_1fr_1fr_28px] gap-2 text-xs text-[#CDCBCA] mt-3 px-3 text-center"><span class="text-start">{{ $tr('Set') }}</span><span>{{ $tr('Reps') }}</span><span>{{ $tr('Kg') }}</span><span/></div>
          <div v-for="(r, i) in rows" :key="i" class="set-row grid grid-cols-[28px_1fr_1fr_28px] items-center gap-2 mt-2 rounded-xl px-3 py-2.5">
            <span class="font-bold">{{ i + 1 }}</span>
            <NumField v-model="r.reps" :min="0" :max="1000" :label="$tr('Reps') + ' · ' + $tr('Set') + ' ' + (i + 1)" input-class="mx-auto w-14 text-center bg-[#2a2d36] rounded-lg py-1.5 font-bold" />
            <NumField v-model="r.kg" :min="0" :max="1000" decimals :label="$tr('Kg') + ' · ' + $tr('Set') + ' ' + (i + 1)" input-class="mx-auto w-16 text-center bg-[#2a2d36] rounded-lg py-1.5 font-bold" />
            <button class="justify-self-end w-6 h-6 rounded-full text-sm leading-none" :class="r.done ? 'text-[#D41514]' : 'border border-[#D41514]'" :aria-label="$tr('Done set') + ' ' + (i + 1)" @click="toggle(r, i)">{{ r.done ? '✓' : '' }}</button>
          </div>
          <button v-if="!saved" class="text-sm underline mt-3" @click="showOptions=!showOptions">{{ $tr('Set options') }}</button>
          <div v-if="showOptions" class="space-y-2 mt-2"><button class="underline" @click="swapping=!swapping">{{ $tr('Swap exercise') }}</button><div v-for="(r,i) in rows" :key="i" class="flex justify-between gap-3 text-sm"><label><input v-model="r.warmup" type="checkbox"> {{ $tr('Warm-up') }} {{ i+1 }}</label><button @click="ses.deleteDraftSet(id,i)">{{ $tr('Delete set') }} {{ i+1 }}</button></div><label class="block">{{ $tr('Notes') }}<textarea v-model="ses.notes[id]" maxlength="500" class="w-full bg-[#23262d] rounded p-2"/></label></div>
          <button v-if="!saved" class="add-set btn-dark w-full mt-3 border border-[#CDCBCA]/60" @click="ses.addSet(id)">{{ $tr('+ Add set') }}</button>
          <div v-if="ses.last(id) && !rt?.active" class="text-sm text-[#CDCBCA] mt-3">{{ $tr('Best weight') }}: {{ ses.best(id) }} {{ $tr('kg') }} · {{ $tr('Last time') }}: {{ ses.last(id)!.sets.length }} × {{ ses.last(id)!.sets[0]?.reps }} · {{ ses.last(id)!.sets[0]?.kg }} {{ $tr('kg') }}</div>
          <button v-if="!saved" class="mobile-finish md:hidden btn-red w-full mt-3" @click="save">{{ $tr('Finish exercise') }}</button>
          <p v-if="saved" class="text-sm mt-2 text-[#CDCBCA]">{{ $tr('Saved. See it in Progress.') }}</p>
      </div>
    </div>
    <div class="mobile-how card bg-[#141010] p-4 mt-4"><b>{{ $tr('How to') }}</b><ol class="text-sm mt-2 space-y-2 text-[#CDCBCA]"><li dir="auto" v-for="(st, i) in ex.instructions" :key="i">{{ Number(i) + 1 }}. {{ st.replace(/^Step:\d+\s*/, '') }}</li></ol></div>
  </div>
  <p v-else class="mt-4 text-[#CDCBCA]">{{ $tr('Loading…') }}</p>
</template>

<style scoped>
.workout-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:20px;align-items:start;min-height:510px}
.workout-media{min-width:0}.exercise-gif{height:300px}.exercise-gif img{height:100%;max-height:300px}
.log-panel{min-width:0;min-height:510px}.set-row{background:#23262d;min-height:66px}.mobile-how{display:none}
.resting .workout-grid{min-height:574px}.resting .log-panel{min-height:574px}
@media(min-width:768px){.workout-screen{margin-top:-5px}.log-panel .grid{grid-template-columns:44px 172px 172px 1fr}.log-panel>.grid{padding:0 16px}.log-panel .set-row{padding-left:16px;padding-right:16px}.last-time{margin-top:21px!important;padding:19px 20px!important}.log-panel .set-row{margin-top:12px}}
@media(max-width:767px){
 .workout-grid{display:flex;flex-direction:column;align-items:stretch;gap:22px;margin-top:16px;min-height:0!important}
 .workout-screen h1{font-size:28px}.exercise-gif{height:200px}.exercise-gif img{max-height:200px}
 .how-to,.last-time{display:none}.mobile-how{display:block}.resting .mobile-how{display:none}
 .log-panel{padding:0;background:transparent;border:0;box-shadow:none;min-height:0!important;border-radius:0}
 .set-row{background:#080808;min-height:57px;border-radius:22px;padding:10px 16px}
 .mobile-finish{margin-top:22px}.resting .log-panel>div:nth-child(2){display:none}
 .resting .add-set{display:none}.credit{margin-top:28px}
 .set-row input{appearance:textfield;width:36px}.set-row input::-webkit-inner-spin-button{appearance:none}
 .set-row button{width:18px;height:18px}
 .resting .mobile-finish{margin-top:70px}
}
</style>
