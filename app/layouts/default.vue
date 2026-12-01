<script setup lang="ts">
import { usePlan } from '~/stores/plan'
import { accountStorage } from '~/utils/accountStorage'
const planStore = usePlan(); onMounted(() => { planStore.restore(); try { const k = 'gainz:reminder-day'; const day = new Date().toLocaleDateString('en-CA'); const pr = JSON.parse(accountStorage.getItem('gainz_prefs') || '{}'); if (pr.reminders && 'Notification' in window && Notification.permission === 'granted' && localStorage.getItem(k) !== day) { localStorage.setItem(k, day); new Notification('GainZ', { body: 'Time to train today.' }) } } catch {} })
const { t } = useI18n()
const route = useRoute()
const sec = computed(() => { const p = route.path; if (p === '/') return '/'; const m: [string, string][] = [['/muscles', '/muscles'], ['/exercise', '/muscles'], ['/favourites', '/muscles'], ['/plan', '/plan'], ['/workout', '/workout'], ['/history', '/progress'], ['/progress', '/progress'], ['/settings', '/settings'], ['/export', '/settings'], ['/about', '/settings'], ['/terms', '/settings'], ['/privacy', '/settings']]; return m.find(x => p.startsWith(x[0]))?.[1] ?? '' })
const ON = '!text-[#e6e6e6] font-bold !border-[#D41514] bg-[#0d0d0d] shadow-[0_0_12px_rgba(212,21,20,.55),inset_0_0_8px_rgba(212,21,20,.25)]'
const side = [
  { to: '/', k: 'home' }, { to: '/muscles', k: 'muscles' }, { to: '/plan', k: 'buildPlan' },
  { to: '/workout', k: 'workout' }, { to: '/progress', k: 'progress' }, { to: '/settings', k: 'settings' }
]
const ico: Record<string,string> = {
  muscles: '<path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>',
  plan: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9.5 3h5v3h-5zM9 11h6M9 15h4"/>',
  progress: '<path d="M4 20h16M8 20v-6M12 20V7M16 20v-9"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'
}
const bar = [
  { to: '/muscles', k: 'muscles' }, { to: '/plan', k: 'plan' }, null,
  { to: '/progress', k: 'progress' }, { to: '/settings', k: 'settings' }
]
</script>
<template>
  <div class="min-h-screen md:flex">
    <LoadingBar/>
    <aside class="hidden md:flex flex-col w-[230px] shrink-0 min-h-screen sticky top-0 h-screen px-5 pt-6 pb-8 bg-[#080808] border-e border-[#4c0c0c]">
      <div dir="ltr" class="mb-8"><BrandMark/></div>
      <NuxtLink v-for="s in side" :key="s.k" :to="s.to" class="h-[46px] mb-1 px-3.5 flex items-center rounded-[10px] text-[15px] text-[#cfcfcf] border border-transparent"
        :class="sec === s.to ? ON : ''" active-class="" exact-active-class="">{{ t('nav.' + s.k) }}</NuxtLink>
      <div class="mt-auto text-[14px] text-[#8a8a8a]">{{ $tr(planStore.period.charAt(0).toUpperCase()+planStore.period.slice(1)) }} · GainZ</div>
    </aside>
    <main class="flex-1 min-w-0 min-h-screen p-4 pt-14 pb-32 md:px-10 md:pt-8 md:pb-7" :class="$route.path !== '/' ? 'hero-grad' : ''"><slot /></main>
    <nav class="md:hidden fixed bottom-[22px] inset-x-[18px] h-[69px] z-10" :aria-label="$tr('Main')">
      <div class="absolute inset-0 rounded-full border border-[#2c2c2c] shadow-[0_10px_28px_rgba(0,0,0,.55)]" style="background:linear-gradient(180deg,#1b1b1b,#0b0b0b)"/>
      <div class="absolute left-1/2 -translate-x-1/2 top-0 w-[70px] h-[36px] rounded-b-full" :style="sec === '/' ? 'background:linear-gradient(180deg,#4a0b0b,#2a0505)' : 'background:transparent'"/>
      <div class="relative h-full grid grid-cols-[1fr_1fr_70px_1fr_1fr] items-center">
        <template v-for="(b, i) in bar" :key="i">
          <NuxtLink v-if="b" :to="b.to" class="flex flex-col items-center gap-1 text-[11.5px] font-semibold text-[#8d8d8d]" :class="sec === b.to ? '!text-[#D41514]' : ''" active-class="">
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="ico[b.k]"/>
            <span>{{ t('nav.' + b.k) }}</span>
          </NuxtLink>
          <NuxtLink v-else to="/" :aria-label="t('nav.home')" class="relative -mt-[16px] justify-self-center w-[61px] h-[61px] rounded-full grid place-items-center border" :class="sec === '/' ? 'border-[#ff5a58]/60 shadow-[0_0_26px_rgba(212,21,20,.65),0_8px_14px_rgba(0,0,0,.5)]' : 'border-[#ff5a58]/40 shadow-[0_8px_14px_rgba(0,0,0,.5)]'" :style="sec === '/' ? 'background:radial-gradient(circle at 50% 30%,#ef3030,#c01212 70%,#a30d0d)' : 'background:radial-gradient(circle at 50% 30%,#c01212,#a30d0d 70%,#7a0b0b)'">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M3.5 11 12 3.8l8.5 7.2"/><path d="M5.5 10v10.2h13V10"/><path d="M10 20.2v-5h4v5"/></svg>
          </NuxtLink>
        </template>
      </div>
    </nav>
  </div>
</template>
