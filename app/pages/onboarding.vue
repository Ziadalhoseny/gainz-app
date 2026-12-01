<script setup lang="ts">
import { saveProfile } from '~/composables/useProfile'
import { accountStorage } from '~/utils/accountStorage'

definePageMeta({ layout: false })
const goals = ['Build muscle', 'Lose fat', 'Stay fit', 'Get stronger']
onMounted(()=>{try{if(JSON.parse(accountStorage.getItem('gainz_profile')||'{}').onboarded)navigateTo('/')}catch{}})
const goal = ref('Build muscle'); const h = ref<number | null>(null); const w = ref<number | null>(null)
const err = ref('')
function done() { err.value=''; if (!saveProfile({goal:goal.value,height:h.value,weight:w.value,onboarded:true})) { err.value = 'Check height (100–250 cm) and weight (30–300 kg).'; return };accountStorage.setItem('gainz_onboarded','1'); navigateTo('/plan') }
function skip() {saveProfile({name:'',goal:'',height:null,weight:null,age:null,onboarded:true}); accountStorage.setItem('gainz_onboarded','1'); navigateTo('/') }
</script>
<template>
  <div class="min-h-screen hero-grad md:grid md:place-items-center md:p-4">
    <div class="p-5 md:p-7 md:w-[560px] md:rounded-2xl md:bg-[#131111] md:border md:border-[#2a2222] md:shadow-[0_10px_40px_rgba(0,0,0,.5)]">
      <div class="text-xs text-[#CDCBCA]/80 hidden md:block">{{ $tr('Step 1 of 3') }}</div>
      <div class="h-1 rounded-full bg-[#23252d] mt-2 md:mt-1.5 overflow-hidden"><div class="h-full w-1/3 bg-[#D41514] rounded-full"/></div>
      <div dir="ltr" class="mt-5"><BrandMark/></div>
      <div class="text-sm text-[#CDCBCA]/80 mt-4 md:hidden">{{ $tr('Step 1 of 3') }}</div>
      <h1 class="text-[28px] md:text-[26px] font-extrabold leading-tight mt-1 md:mt-[24px]">{{ $tr('Welcome, let us set you up') }}</h1>
      <p class="text-sm text-[#CDCBCA]/80 mt-2">{{ $tr('Three quick questions so we can build your plan.') }}</p>
      <form @submit.prevent="done">
        <div class="font-bold mt-5 md:mt-[22px]">{{ $tr('Your goal') }}</div>
        <div class="flex flex-wrap gap-2 mt-3"><button v-for="g in goals" :key="g" type="button" class="chip rounded-full px-4 py-2 text-sm" :class="goal === g ? 'bg-[#D41514] font-bold shadow-[0_0_14px_rgba(212,21,20,.6)]' : 'bg-[#0d0d0d] border border-[#333]'" @click="goal = g">{{ $tr(g) }}</button></div>
        <div class="grid grid-cols-2 gap-3 mt-6 md:mt-8">
          <label class="text-sm text-[#CDCBCA]/80">{{ $tr('Height') }}<span class="relative block mt-1.5"><input v-model.number="h" type="number" min="100" max="250" class="w-full bg-[#21242c] rounded-lg px-4 py-2.5 font-bold text-white"><span class="absolute end-4 top-1/2 -translate-y-1/2 text-sm text-[#CDCBCA]/70">{{ $tr('cm') }}</span></span></label>
          <label class="text-sm text-[#CDCBCA]/80">{{ $tr('Weight') }}<span class="relative block mt-1.5"><input v-model.number="w" type="number" min="30" max="300" class="w-full bg-[#21242c] rounded-lg px-4 py-2.5 font-bold text-white"><span class="absolute end-4 top-1/2 -translate-y-1/2 text-sm text-[#CDCBCA]/70">{{ $tr('kg') }}</span></span></label>
        </div>
        <p v-if="err" class="text-sm text-[#ff6b6a] mt-3">{{ $tr(err) }}</p>
        <button class="btn-dark w-full mt-6 border border-[#CDCBCA]/60 !py-3.5">{{ $tr('Continue') }}</button>
        <button type="button" class="block mx-auto mt-4 text-sm text-[#CDCBCA]/80 transition hover:text-white" @click="skip">{{ $tr('Skip for now') }}</button>
      </form>
    </div>
  </div>
</template>

<style scoped>
@media(min-width:768px){h1{font-size:30px!important}.min-h-screen>div{padding:40px 40px 30px}}
@media(max-width:767px){.min-h-screen>div{padding:52px 24px}h1{font-size:34px!important;max-width:340px}form{margin-top:28px}}
</style>
