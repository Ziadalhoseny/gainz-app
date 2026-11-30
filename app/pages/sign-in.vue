<script setup lang="ts">
definePageMeta({ layout: false })
const a = useAuth(); const email = ref(''); const pw = ref(''); const mode = ref<'in' | 'up' | 'reset' | 'sent'>('in'); const note = ref('')
const msg: Record<string, string> = { 'auth/invalid-credential': 'Wrong email or password.', 'auth/email-already-in-use': 'That email already has an account.', 'auth/weak-password': 'Use at least 6 characters.', 'auth/invalid-email': 'Check the email address.' }
onMounted(() => { const d = new URLSearchParams(location.search).get('demo'); if (d) { mode.value = d as any; email.value = 'ahmed@email.com' } })
async function go() {
  note.value = ''
  const ok = mode.value === 'in' ? await a.signIn(email.value, pw.value) : mode.value === 'up' ? await a.signUp(email.value, pw.value) : await a.reset(email.value)
  if (ok && mode.value === 'reset') mode.value = 'sent'
}
</script>
<template>
  <div class="min-h-screen hero-grad md:flex md:items-center md:justify-center md:gap-24 md:p-8 p-5">
    <!-- brand block (sign in / create) -->
    <div v-if="mode === 'in' || mode === 'up'" class="md:max-w-sm">
      <div class="flex items-center gap-2.5 text-xl font-bold"><span class="w-4 h-4 rounded-full bg-[#D41514]"/>GainZ</div>
      <h1 class="text-[30px] md:text-[44px] font-extrabold leading-[1.08] mt-6 md:mt-5">{{ $tr('Build your plan.') }}<br>{{ $tr('Track every rep.') }}</h1>
      <p class="text-sm text-[#CDCBCA]/80 mt-3 md:max-w-[280px]">{{ $tr('Pick your split, log your weights and watch your progress.') }}</p>
    </div>
    <form v-if="mode === 'in' || mode === 'up'" class="mt-6 md:mt-0 md:rounded-2xl md:border md:border-[#2a2222] md:bg-[#131111] md:p-7 md:w-[420px]" @submit.prevent="go">
      <h2 class="hidden md:block text-xl font-bold">{{ $tr(mode === 'in' ? 'Sign in' : 'Create account') }}</h2>
      <label class="block text-xs text-[#CDCBCA]/80 mt-3">{{ $tr('Email') }}<input v-model="email" type="email" required class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-1.5 text-sm text-white"></label>
      <label class="block text-xs text-[#CDCBCA]/80 mt-3">{{ $tr('Password') }}<input v-model="pw" type="password" required minlength="6" class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-1.5 text-sm text-white"></label>
      <div class="text-end mt-2"><button type="button" class="text-xs font-semibold" @click="mode = 'reset'">{{ $tr('Forgot password?') }}</button></div>
      <p v-if="a.error" class="text-sm text-[#ff6b6a] mt-2">{{ $tr(msg[a.error] || 'Something went wrong. Try again.') }}</p>
      <button class="btn-dark w-full mt-4 border border-[#CDCBCA]/60 !py-3.5">{{ $tr(mode === 'in' ? 'Sign in' : 'Create account') }}</button>
      <div class="text-center text-xs text-[#CDCBCA]/70 my-2.5">{{ $tr('or') }}</div>
      <button type="button" class="btn-dark w-full !py-3.5" @click="a.google()">{{ $tr('Continue with Google') }}</button>
      <div class="text-center text-xs text-[#CDCBCA]/80 mt-4">{{ $tr(mode === 'in' ? 'New here?' : 'Have an account?') }} <button type="button" class="font-bold text-white" @click="mode = mode === 'in' ? 'up' : 'in'">{{ $tr(mode === 'in' ? 'Create account' : 'Sign in') }}</button></div>
    </form>
    <!-- reset -->
    <form v-else-if="mode === 'reset'" class="md:rounded-2xl md:border md:border-[#2a2222] md:bg-[#131111] md:p-8 md:w-[440px]" @submit.prevent="go">
      <div class="flex items-center gap-2.5 text-xl font-bold"><span class="w-4 h-4 rounded-full bg-[#D41514]"/>GainZ</div>
      <h1 class="text-[28px] md:text-[22px] font-extrabold mt-6 md:mt-5">{{ $tr('Reset your password') }}</h1>
      <p class="text-sm text-[#CDCBCA]/80 mt-2">{{ $tr('Enter your email and we will send you a link to set a new password.') }}</p>
      <label class="block text-xs text-[#CDCBCA]/80 mt-5">{{ $tr('Email') }}<input v-model="email" type="email" required class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-1.5 text-sm text-white"></label>
      <p v-if="a.error" class="text-sm text-[#ff6b6a] mt-2">{{ $tr(msg[a.error] || 'Something went wrong. Try again.') }}</p>
      <button class="btn-dark w-full mt-4 border border-[#CDCBCA]/60 !py-3.5">{{ $tr('Send reset link') }}</button>
      <button type="button" class="block mx-auto mt-4 text-xs text-[#CDCBCA]/80" @click="mode = 'in'">{{ $tr('‹ Back to sign in') }}</button>
    </form>
    <!-- sent -->
    <div v-else class="md:rounded-2xl md:border md:border-[#2a2222] md:bg-[#131111] md:p-8 md:w-[440px] md:text-center">
      <div class="flex items-center gap-2.5 text-xl font-bold md:justify-center"><span class="w-4 h-4 rounded-full bg-[#D41514]"/>GainZ</div>
      <div class="w-14 h-14 rounded-full border-2 border-[#D41514] grid place-items-center text-[#D41514] text-2xl mt-8 md:mt-5 md:mx-auto shadow-[0_0_14px_rgba(212,21,20,.5)]">✓</div>
      <h1 class="text-[30px] md:text-[22px] font-extrabold mt-4">{{ $tr('Check your email') }}</h1>
      <p class="text-sm text-[#CDCBCA]/80 mt-2">{{ $tr('We sent a password reset link to') }} <b class="text-white">{{ email }}</b>. {{ $tr('It expires in about an hour.') }}</p>
      <button class="btn-dark w-full mt-6 !py-3.5 border border-[#CDCBCA]/40" @click="mode = 'in'">{{ $tr('Back to sign in') }}</button>
      <div class="text-xs text-[#CDCBCA]/80 mt-4 text-center">{{ $tr('Did not get it?') }} <button class="font-bold text-white" @click="go">{{ $tr('Resend link') }}</button></div>
    </div>
  </div>
</template>
