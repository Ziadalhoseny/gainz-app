<script setup lang="ts">
definePageMeta({ layout: false })
const a = useAuth(); const email = ref(''); const pw = ref(''); const mode = ref<'in' | 'up' | 'reset'>('in'); const note = ref('')
const msg: Record<string, string> = { 'auth/invalid-credential': 'Wrong email or password.', 'auth/email-already-in-use': 'That email already has an account.', 'auth/weak-password': 'Use at least 6 characters.', 'auth/invalid-email': 'Check the email address.' }
async function go() {
  note.value = ''
  const ok = mode.value === 'in' ? await a.signIn(email.value, pw.value) : mode.value === 'up' ? await a.signUp(email.value, pw.value) : await a.reset(email.value)
  if (ok && mode.value === 'reset') note.value = 'If that email has an account, a reset link is on its way. It works for about an hour.'
}
</script>
<template>
  <div class="min-h-screen hero-grad grid place-items-center p-4">
    <form class="card bg-black p-6 w-full max-w-sm space-y-3" @submit.prevent="go">
      <h1 class="text-2xl font-bold">{{ $tr(mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Reset password') }}</h1>
      <input v-model="email" type="email" required :placeholder="$tr('Email')" class="w-full bg-[#222] rounded px-3 py-2">
      <input v-if="mode !== 'reset'" v-model="pw" type="password" required minlength="6" :placeholder="$tr('Password')" class="w-full bg-[#222] rounded px-3 py-2">
      <p v-if="a.error" class="text-sm text-[#D41514]">{{ $tr(msg[a.error] || 'Something went wrong. Try again.') }}</p>
      <p v-if="note" class="text-sm text-[#CDCBCA]">{{ note }}</p>
      <button class="btn-red w-full">{{ $tr(mode === 'reset' ? 'Send reset link' : 'Continue') }}</button>
      <button v-if="mode !== 'reset'" type="button" class="btn-dark w-full" @click="a.google()">{{ $tr('Continue with Google') }}</button>
      <div class="text-xs text-[#CDCBCA] flex justify-between"><button type="button" @click="mode = mode === 'in' ? 'up' : 'in'">{{ $tr(mode === 'in' ? 'Create account' : 'Back to sign in') }}</button><button type="button" @click="mode = 'reset'">{{ $tr('Forgot password?') }}</button></div>
    </form>
  </div>
</template>
