<script setup lang="ts">
const { t } = useI18n()
const side = [
  { to: '/', k: 'home' }, { to: '/muscles', k: 'muscles' }, { to: '/plan', k: 'buildPlan' },
  { to: '/workout', k: 'workout' }, { to: '/progress', k: 'progress' }, { to: '/settings', k: 'settings' }
]
const ico: Record<string,string> = {"muscles": "<path d=\"M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12\"/>", "plan": "<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 9h6M9 13h6\"/>", "progress": "<path d=\"M6 20V12M12 20V5M18 20v-6\"/>", "settings": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3\"/>"}
const bar = [
  { to: '/muscles', k: 'muscles' }, { to: '/plan', k: 'plan' }, null,
  { to: '/progress', k: 'progress' }, { to: '/settings', k: 'settings' }
]
</script>
<template>
  <div class="min-h-screen md:flex">
    <aside class="hidden md:flex flex-col w-[152px] shrink-0 border-e border-[#262626] p-3 gap-2">
      <div class="flex items-center gap-2 font-bold mb-4"><span class="w-3 h-3 rounded-full bg-[#D41514]"/>GainZ</div>
      <NuxtLink v-for="s in side" :key="s.k" :to="s.to" class="px-3 py-2 rounded-lg text-sm text-[#CDCBCA]"
        active-class="!text-white border border-[#D41514]">{{ t('nav.' + s.k) }}</NuxtLink>
    </aside>
    <main class="flex-1 p-4 pb-28 md:pb-4" :class="['/muscles','/plan'].includes($route.path) ? 'hero-grad' : ''"><slot /></main>
    <nav class="md:hidden fixed bottom-3 inset-x-3 h-14 rounded-full bg-[#111] border border-[#262626] flex items-center justify-around z-10">
      <template v-for="(b, i) in bar" :key="i">
        <NuxtLink v-if="b" :to="b.to" class="text-[10px] text-[#CDCBCA] flex flex-col items-center gap-0.5" active-class="!text-[#D41514]"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="ico[b.k]"/>{{ t('nav.' + b.k) }}</NuxtLink>
        <NuxtLink v-else to="/" :aria-label="t('nav.home')"
          class="-mt-8 w-14 h-14 rounded-full bg-[#D41514] shadow-[0_0_20px_#D41514aa] grid place-items-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M3 11l9-8 9 8v10H3z"/></svg>
        </NuxtLink>
      </template>
    </nav>
  </div>
</template>
