<script setup lang="ts">
import { useAuth } from '~/stores/auth'
definePageMeta({ layout: false })
const a = useAuth(); const name = ref(''); const email = ref(''); const pw = ref(''); const showPw = ref(false); const mode = ref<'in' | 'up' | 'reset' | 'sent'>('in'); const note = ref('')
const cooldown=ref(0);let resetTick:any;onBeforeUnmount(()=>clearInterval(resetTick));function beginCooldown(){cooldown.value=60;clearInterval(resetTick);resetTick=setInterval(()=>{if(cooldown.value>0)cooldown.value--;else clearInterval(resetTick)},1000)}
const { locale, setLocale } = useI18n()
const msg: Record<string, string> = { 'auth/invalid-credential': 'Wrong email or password.', 'auth/email-already-in-use': 'That email already has an account.', 'auth/weak-password': 'Use at least 8 characters.', 'auth/invalid-email': 'Check the email address.' }
function switchMode(m: 'in' | 'up') { name.value = ''; email.value = ''; pw.value = ''; showPw.value = false; a.error = ''; mode.value = m }
function toReset() { pw.value = ''; showPw.value = false; a.error = ''; mode.value = 'reset' }
async function go() {
  note.value = ''
  const ok = mode.value === 'in' ? await a.signIn(email.value, pw.value) : mode.value === 'up' ? await a.signUp(email.value, pw.value, name.value.trim()) : await a.reset(email.value)
  if (ok && (mode.value === 'reset'||mode.value === 'sent')) { mode.value = 'sent';beginCooldown() }
  else if (ok) { const destination=mode.value === 'up' ? '/onboarding' : (sessionStorage.getItem('gainz_return') || '/');sessionStorage.removeItem('gainz_return');await navigateTo(destination) }
}
async function google() { if (await a.google()) await navigateTo(sessionStorage.getItem('gainz_return') || '/') }
</script>
<template>
  <div class="auth-screen min-h-screen hero-grad md:flex md:items-center md:justify-center md:gap-24 md:p-8 p-5">
    <button class="absolute top-4 end-5 text-sm" type="button" @click="setLocale(locale === 'ar' ? 'en' : 'ar')">{{ locale === 'ar' ? 'English' : 'العربية' }}</button>
    <!-- brand block (sign in / create) -->
    <div v-if="mode === 'in' || mode === 'up'" class="md:max-w-sm">
      <div dir="ltr" class=""><BrandMark/></div>
      <h1 class="text-[30px] md:text-[44px] font-extrabold leading-[1.08] mt-6 md:mt-5">{{ $tr('Build your plan.') }}<br>{{ $tr('Track every rep.') }}</h1>
      <p class="text-sm text-[#CDCBCA]/80 mt-3 md:max-w-[280px]">{{ $tr('Pick your split, log your weights and watch your progress.') }}</p>
    </div>
    <form v-if="mode === 'in' || mode === 'up'" class="mt-6 md:mt-0 md:rounded-2xl md:border md:border-[#2a2222] md:bg-[#131111] md:p-7 md:w-[420px]" @submit.prevent="go">
      <h2 class="hidden md:block text-xl font-bold">{{ $tr(mode === 'in' ? 'Sign in' : 'Create account') }}</h2>
      <label v-if="mode === 'up'" class="block text-xs text-[#CDCBCA]/80 mt-3">{{ $tr('Name') }}<input v-model="name" type="text" required maxlength="60" autocomplete="name" class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-1.5 text-sm text-white"></label>
      <label class="block text-xs text-[#CDCBCA]/80 mt-3">{{ $tr('Email') }}<input v-model="email" type="email" required class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-1.5 text-sm text-white"></label>
      <label class="block text-xs text-[#CDCBCA]/80 mt-3">{{ $tr('Password') }}<span class="relative block"><input v-model="pw" :type="showPw ? 'text' : 'password'" required :minlength="mode === 'up' ? 8 : 6" :autocomplete="mode === 'up' ? 'new-password' : 'current-password'" class="w-full bg-[#21242c] rounded-lg px-4 pe-11 py-3 mt-1.5 text-sm text-white"><button type="button" class="pw-eye" :aria-label="$tr(showPw ? 'Hide password' : 'Show password')" @click="showPw = !showPw"><svg v-if="!showPw" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg><svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/><line x1="3" y1="3" x2="21" y2="21"/></svg></button></span></label>
      <div class="text-end mt-2"><button type="button" class="text-xs font-semibold" @click="toReset">{{ $tr('Forgot password?') }}</button></div>
      <p v-if="a.error" class="text-sm text-[#ff6b6a] mt-2">{{ $tr(msg[a.error] || 'Something went wrong. Try again.') }}</p>
      <button class="btn-dark w-full mt-4 border border-[#CDCBCA]/60 !py-3.5">{{ $tr(mode === 'in' ? 'Sign in' : 'Create account') }}</button>
      <div class="text-center text-xs text-[#CDCBCA]/70 my-2.5">{{ $tr('or') }}</div>
      <button type="button" class="google-button w-full !py-3.5" @click="google">{{ $tr('Continue with Google') }}</button>
      <div class="text-center text-xs text-[#CDCBCA]/80 mt-4">{{ $tr(mode === 'in' ? 'New here?' : 'Have an account?') }} <button type="button" class="font-bold text-white" @click="switchMode(mode === 'in' ? 'up' : 'in')">{{ $tr(mode === 'in' ? 'Create account' : 'Sign in') }}</button></div>
    </form>
    <!-- reset -->
    <form v-else-if="mode === 'reset'" class="reset-screen md:rounded-2xl md:border md:border-[#2a2222] md:bg-[#131111] md:p-8 md:w-[440px]" @submit.prevent="go">
      <div dir="ltr" class=""><BrandMark/></div>
      <h1 class="text-[28px] md:text-[22px] font-extrabold mt-6 md:mt-5">{{ $tr('Reset your password') }}</h1>
      <p class="text-sm text-[#CDCBCA]/80 mt-2">{{ $tr('Enter your email and we will send you a link to set a new password.') }}</p>
      <label class="block text-xs text-[#CDCBCA]/80 mt-5">{{ $tr('Email') }}<input v-model="email" type="email" required class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-1.5 text-sm text-white"></label>
      <p v-if="a.error" class="text-sm text-[#ff6b6a] mt-2">{{ $tr(msg[a.error] || 'Something went wrong. Try again.') }}</p>
      <button class="btn-dark w-full mt-4 border border-[#CDCBCA]/60 !py-3.5">{{ $tr('Send reset link') }}</button>
      <button type="button" class="block mx-auto mt-4 text-xs text-[#CDCBCA]/80" @click="switchMode('in')">{{ $tr('‹ Back to sign in') }}</button>
    </form>
    <!-- sent -->
    <div v-else class="sent-screen md:rounded-2xl md:border md:border-[#2a2222] md:bg-[#131111] md:p-8 md:w-[440px] md:text-center">
      <div dir="ltr" class="md:flex md:justify-center"><BrandMark/></div>
      <div class="w-14 h-14 rounded-full border-2 border-[#D41514] grid place-items-center text-[#D41514] text-2xl mt-8 md:mt-5 md:mx-auto shadow-[0_0_14px_rgba(212,21,20,.5)]">✓</div>
      <h1 class="text-[30px] md:text-[22px] font-extrabold mt-4">{{ $tr('Check your email') }}</h1>
      <p class="text-sm text-[#CDCBCA]/80 mt-2">{{ $tr('We sent a password reset link to') }} <bdi dir="ltr" class="font-bold text-white">{{ email }}</bdi>. {{ $tr('It expires in about an hour.') }}</p>
      <button class="btn-dark w-full mt-6 !py-3.5 border border-[#CDCBCA]/40" @click="switchMode('in')">{{ $tr('Back to sign in') }}</button>
      <div class="text-xs text-[#CDCBCA]/80 mt-4 text-center">{{ $tr('Did not get it?') }} <button class="font-bold text-white disabled:opacity-40" :disabled="cooldown>0" @click="go">{{ $tr('Resend link') }}<span v-if="cooldown"> ({{ cooldown }})</span></button></div>
    </div>
  </div>
</template>

<style scoped>
.pw-eye{position:absolute;top:50%;transform:translateY(-50%);inset-inline-end:12px;color:#CDCBCA;opacity:.75;transition:opacity .15s;padding:4px;display:grid;place-items:center}
.pw-eye:active{opacity:.4}
.google-button{background:#23262d;border-radius:9px;font-weight:600}
@media(min-width:768px){.auth-screen>form{padding-top:32px;padding-bottom:36px}.auth-screen>form h2{font-size:28px}.auth-screen input{padding-top:16px;padding-bottom:16px}.auth-screen>form>div.text-center.text-xs{margin:20px 0}}
@media(max-width:767px){.auth-screen{padding-top:68px;padding-inline:24px}.auth-screen h1{font-size:38px;line-height:1.12;margin-top:48px}.auth-screen>form{margin-top:42px}.auth-screen>form input{padding-top:17px;padding-bottom:17px}.auth-screen>form>label{margin-top:22px}.auth-screen>form>div.text-center.text-xs.my-2\.5{display:none}.google-button{margin-top:14px}.auth-screen>form>button.block{margin-top:28px}}
@media(max-width:767px){.auth-screen:has(.sent-screen){padding-top:104px}.sent-screen>div:nth-child(2){width:82px;height:82px;margin-top:56px;font-size:36px}.sent-screen h1{margin-top:28px}.sent-screen>button{margin-top:36px}.sent-screen>div:last-child{margin-top:28px}.reset-screen h1{font-size:30px!important;white-space:nowrap}}
@media(max-width:767px){.auth-screen:has(.reset-screen){padding-top:104px}.auth-screen>.reset-screen{margin-top:0}.auth-screen .reset-screen h1{font-size:30px;white-space:nowrap;margin-top:46px}.reset-screen label{margin-top:32px!important}}
@media(min-width:768px){.reset-screen,.sent-screen{min-height:430px;padding:36px!important}.sent-screen h1{font-size:28px}.sent-screen>div:nth-child(2){height:70px;width:70px}}
</style>
