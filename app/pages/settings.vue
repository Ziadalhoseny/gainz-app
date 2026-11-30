<script setup lang="ts">
const a = useAuth(); const { locale, setLocale } = useI18n(); const confirm = ref(''); const del = ref(false)
const ses = useSession(); onMounted(() => ses.load())
function exportData() { const b = new Blob([JSON.stringify(ses.history, null, 2)], { type: 'application/json' }); const u = URL.createObjectURL(b); const l = document.createElement('a'); l.href = u; l.download = 'gainz-export.json'; l.click(); URL.revokeObjectURL(u) }
</script>
<template>
  <h1 class="text-3xl font-bold">{{ $t("settings.title") }}</h1>
  <div class="card bg-black p-4 mt-4 space-y-3 max-w-lg">
    <div class="flex justify-between items-center"><span>{{ $tr('Language') }}</span>
      <div class="flex gap-2"><button class="rounded-full px-3 py-1 text-sm border" :class="locale === 'en' ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="setLocale('en')">{{ $tr('English') }}</button><button class="rounded-full px-3 py-1 text-sm border" :class="locale === 'ar' ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="setLocale('ar')">العربية</button></div></div>
    <div class="flex justify-between"><span>{{ $tr('Units') }}</span><span class="text-[#CDCBCA]">{{ $tr('kg') }}</span></div>
    <div v-if="a.user" class="flex justify-between"><span>{{ $tr('Email') }}</span><span class="text-[#CDCBCA]">{{ a.user.email }}</span></div>
    <NuxtLink to="/export" class="btn-dark w-full block text-center">{{ $tr('Export my data') }}</NuxtLink>
    <button v-if="a.user" class="btn-dark w-full" @click="a.out()">{{ $tr('Sign out') }}</button>
    <template v-if="a.user"><button class="text-[#D41514] text-sm" @click="del = !del">{{ $tr('Delete account') }}</button>
      <div v-if="del" class="space-y-2"><p class="text-xs text-[#CDCBCA]">{{ $tr('Type DELETE to permanently remove your account.') }}</p><input v-model="confirm" class="w-full bg-[#222] rounded px-3 py-2"><button class="btn-red w-full" :disabled="confirm !== 'DELETE'" :class="confirm !== 'DELETE' && 'opacity-40'" @click="a.remove()">{{ $tr('Delete forever') }}</button></div></template>
    <NuxtLink to="/about" class="text-xs text-[#CDCBCA] underline">{{ $tr('About · Terms · Privacy') }}</NuxtLink>
  </div>
</template>
