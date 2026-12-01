<script setup lang="ts">
import { useAuth } from '~/stores/auth'
import { saveProfile } from '~/composables/useProfile'
import { accountStorage } from '~/utils/accountStorage'

const a = useAuth(); const { locale, setLocale } = useI18n()
const prof = reactive({ name: '', goal: '', customGoal: '', height: null as number | null, weight: null as number | null, age: null as number | null, photo:'' })
const prefs = reactive({ rest: 90, reminders: false, gifs: true })
const remNote = ref('')
async function toggleRem() { remNote.value = ''; if (prefs.reminders) { prefs.reminders = false; return }
  if (!import.meta.client || !('Notification' in window)) { remNote.value = 'Reminders are not supported in this browser.'; return }
  const r = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
  if (r === 'granted') prefs.reminders = true; else remNote.value = 'Notifications are blocked. Allow them in your browser settings.' }
async function chooseLang(l: 'en' | 'ar') { await setLocale(l); try { const o = JSON.parse(accountStorage.getItem('gainz_prefs') || '{}'); accountStorage.setItem('gainz_prefs', JSON.stringify({ ...o, ...prefs, language: l })); window.dispatchEvent(new Event('gainz-profile-change')) } catch {} }
const goals = ['Build muscle', 'Lose fat', 'Stay fit', 'Get stronger']
const restField = ref<{ begin: () => void } | null>(null)
const profileError=ref(''); const photoInput=ref<HTMLInputElement|null>(null);
async function photo(event:Event) { const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;if(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024){profileError.value='Use a JPEG or PNG up to 5 MB.';return};const image=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const size=Math.min(image.width,image.height);canvas.getContext('2d')!.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,256,256);prof.photo=canvas.toDataURL('image/jpeg',0.8);save() }
const delOpen = ref(false); const confirm = ref(''); const saved = ref(false); const resetSent = ref(false)
const outOpen = ref(false)
async function doOut() { outOpen.value = false; await a.out() }
const editModal = ref<'' | 'name' | 'email' | 'pw' | 'goal'>('')
const goalCustom = ref(false); const customTmp = ref('')
const nameTmp = ref(''); const emailTmp = ref(''); const curPw = ref(''); const newPw = ref('')
const modalErr = ref(''); const modalNote = ref(''); const modalBusy = ref(false)
const pwUser = computed(() => a.isPasswordUser())
const emsg: Record<string, string> = { 'auth/invalid-credential': 'Wrong current password.', 'auth/wrong-password': 'Wrong current password.', 'auth/email-already-in-use': 'That email already has an account.', 'auth/weak-password': 'Use at least 8 characters.', 'auth/invalid-email': 'Check the email address.', 'auth/too-many-requests': 'Too many attempts. Try again in a few minutes.', 'auth/network-request-failed': 'Network error. Check your connection and try again.' }
function openEdit(k: 'name' | 'email' | 'pw' | 'goal') { modalErr.value = ''; modalNote.value = ''; curPw.value = ''; newPw.value = ''; goalCustom.value = false; if (k === 'name') nameTmp.value = prof.name; if (k === 'email') emailTmp.value = email.value; editModal.value = k }
function pickGoal(g: string) { prof.goal = g; save(); editModal.value = '' }
function saveCustomGoal() { const v = customTmp.value.trim(); if (!v) return; prof.customGoal = v; prof.goal = v; goalCustom.value = false; save(); editModal.value = '' }
async function saveEdit() {
  modalErr.value = ''; modalNote.value = ''
  if (editModal.value === 'name') { const v = nameTmp.value.trim(); if (v) { prof.name = v; save() } editModal.value = ''; return }
  modalBusy.value = true
  try {
    if (editModal.value === 'email') {
      const v = emailTmp.value.trim(); if (!v || v === email.value) { editModal.value = ''; return }
      if (!await a.changeEmail(v, curPw.value)) { modalErr.value = emsg[a.error] || 'Something went wrong. Try again.'; return }
      modalNote.value = 'Email updated'; curPw.value = ''
    } else if (editModal.value === 'pw') {
      if (!await a.changePassword(curPw.value, newPw.value)) { modalErr.value = emsg[a.error] || 'Something went wrong. Try again.'; return }
      modalNote.value = 'Password updated'; curPw.value = ''; newPw.value = ''
    }
  } finally { modalBusy.value = false }
}
onMounted(() => {
  try { Object.assign(prof, JSON.parse(accountStorage.getItem('gainz_profile') || '{}')) } catch {}
  try { Object.assign(prefs, JSON.parse(accountStorage.getItem('gainz_prefs') || '{}')) } catch {}
})
const email = computed(() => a.user?.email || '')
const cycleGoal = () => { prof.goal = goals[(goals.indexOf(prof.goal) + 1) % goals.length]! }
function save() { if(!saveProfile(prof,{...prefs,language:locale.value})){profileError.value='Check height (100–250 cm), weight (30–300 kg) and age (13–120).';return};profileError.value=''; saved.value = true; setTimeout(() => saved.value = false, 2000) }
async function pw() { if (email.value && await a.reset(email.value)) resetSent.value = true }
function closeDel() { delOpen.value = false; confirm.value = '' }
</script>
<template>
  <div class="page-head md:flex md:items-start md:justify-between max-md:-mt-4">
    <div><h1 class="text-3xl md:text-4xl font-extrabold">{{ $t('settings.title') }}</h1><p class="max-md:!hidden md:block text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('Manage your account and preferences') }}</p></div>
    <button class="max-md:!hidden md:block btn-dark border border-[#CDCBCA]/60 !px-6" @click="save">{{ saved ? $tr('Saved') : $tr('Save changes') }}</button>
  </div>
  <p v-if="profileError" class="text-[#ff6b6a] mt-3">{{ $tr(profileError) }}</p><div class="md:grid md:grid-cols-2 md:gap-4 max-md:mt-4 md:mt-4 md:items-start">
    <div class="settings-profile md:card md:bg-[#111] md:p-4">
      <div class="card bg-[#111] p-4 md:border-0 md:bg-transparent md:p-0">
        <div class="flex items-center gap-4"><button type="button" class="w-[60px] h-[60px] md:w-[54px] md:h-[54px] rounded-full bg-[#D41514] overflow-hidden shrink-0" :aria-label="$tr('Upload photo')" @click="photoInput?.click()"><img v-if="prof.photo" :src="prof.photo" alt="" class="w-full h-full object-cover"></button><input ref="photoInput" type="file" accept="image/jpeg,image/png" class="hidden" @change="photo"><div><div class="font-bold text-lg">{{ prof.name || a.user?.name || $tr('Name') }}</div><div class="text-sm text-[#CDCBCA]/80">{{ email }}</div></div></div>
        <div class="max-md:!hidden md:grid grid-cols-3 gap-3 mt-4">
          <label class="rounded-xl bg-[#21242c] py-3 text-center"><span class="block text-sm text-[#CDCBCA]/80">{{ $tr('Height') }}</span><NumField v-model="prof.height" :min="100" :max="250" :label="$tr('Height')" input-class="w-16 bg-transparent text-center font-bold text-lg" /> <span class="font-bold">{{ $tr('cm') }}</span></label>
          <label class="rounded-xl bg-[#21242c] py-3 text-center"><span class="block text-sm text-[#CDCBCA]/80">{{ $tr('Weight') }}</span><NumField v-model="prof.weight" :min="30" :max="300" :label="$tr('Weight')" input-class="w-14 bg-transparent text-center font-bold text-lg" /> <span class="font-bold">{{ $tr('kg') }}</span></label>
          <label class="rounded-xl bg-[#21242c] py-3 text-center"><span class="block text-sm text-[#CDCBCA]/80">{{ $tr('Age') }}</span><NumField v-model="prof.age" :min="13" :max="120" :label="$tr('Age')" input-class="w-16 bg-transparent text-center font-bold text-lg" /></label>
        </div>
        <div class="border-t border-[#2a2a2a] mt-3 md:!hidden"/>
        <div class="mt-2 md:mt-3">
          <div class="row" @click="openEdit('name')"><b>{{ $tr('Name') }}</b><span class="sub">{{ prof.name }} ›</span></div>
          <div class="row" @click="openEdit('email')"><b>{{ $tr('Email') }}</b><span class="sub">{{ email }} ›</span></div>
          <div class="row" @click="openEdit('goal')"><b>{{ $tr('Goal') }}</b><span class="sub">{{ $tr(prof.goal) }} ›</span></div>
          <div class="row" @click="openEdit('pw')"><b>{{ $tr('Password') }}</b><span class="sub">•••••••• ›</span></div>
          <NuxtLink to="/export" class="row max-md:!hidden"><b>{{ $tr('Export my data') }}</b><span class="sub">{{ $tr('Back up your workouts') }} ›</span></NuxtLink>
          <NuxtLink to="/about" class="row max-md:!hidden"><b>{{ $tr('About GainZ') }}</b><span class="sub">{{ $tr('Terms, privacy, credits') }} ›</span></NuxtLink>
          <button class="row w-full max-md:!hidden" @click="outOpen = true"><b>{{ $tr('Log out') }}</b><span class="sub">›</span></button>
          <button class="row w-full max-md:!hidden !border-0" @click="delOpen = true"><b class="text-[#D41514]">{{ $tr('Delete account') }}</b><span class="sub">{{ $tr('Permanently remove your data') }} ›</span></button>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-3 mt-3 md:!hidden">
      <div class="rounded-2xl bg-[#111] border border-[#2a2a2a] py-[3px] text-center"><div class="text-sm text-[#CDCBCA]/80">{{ $tr('Height') }}</div><div class="flex justify-center items-baseline gap-[3px]"><NumField v-model="prof.height" :min="100" :max="250" :label="$tr('Height')" input-class="min-w-[3ch] bg-transparent text-center font-bold" /> <span v-if="prof.height" class="font-bold">{{ $tr('cm') }}</span></div></div>
      <div class="rounded-2xl bg-[#111] border border-[#2a2a2a] py-[3px] text-center"><div class="text-sm text-[#CDCBCA]/80">{{ $tr('Weight') }}</div><div class="flex justify-center items-baseline gap-[3px]"><NumField v-model="prof.weight" :min="30" :max="300" :label="$tr('Weight')" input-class="min-w-[3ch] bg-transparent text-center font-bold" /> <span v-if="prof.weight" class="font-bold">{{ $tr('kg') }}</span></div></div>
      <div class="rounded-2xl bg-[#111] border border-[#2a2a2a] py-[3px] text-center"><div class="text-sm text-[#CDCBCA]/80">{{ $tr('Age') }}</div><NumField v-model="prof.age" :min="13" :max="120" :label="$tr('Age')" input-class="w-14 bg-transparent text-center font-bold" /></div>
    </div>
    <div class="settings-prefs md:card md:bg-[#111] md:p-4 mt-4 md:mt-0">
      <h2 class="font-bold text-lg mb-2">{{ $tr('Preferences') }}</h2>
      <div class="pill md:pill-flat" @click="restField?.begin()"><b><span class="md:hidden">{{ $tr('Rest timer') }}</span><span class="max-md:!hidden">{{ $tr('Default rest timer') }}</span></b><span class="sub">{{ prefs.rest }} {{ $tr('sec') }} ›</span></div>
      <NumField ref="restField" v-model="prefs.rest" :min="15" :max="600" :label="$tr('Rest timer') + ' · ' + $tr('sec')" input-class="hidden" />
      <div class="pill md:pill-flat"><b>{{ $tr('Language') }}</b><span class="flex gap-2"><button class="chip rounded-full px-3 py-0.5 text-sm border" :class="locale === 'en' ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="chooseLang('en')">EN</button><button class="chip rounded-full px-3 py-0.5 text-sm border" :class="locale === 'ar' ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="chooseLang('ar')">ع</button></span></div>
      <div class="pill md:pill-flat" @click="toggleRem"><div><b>{{ $tr('Workout reminders') }}</b><div class="max-md:!hidden md:block text-sm text-[#CDCBCA]/80">{{ $tr('Notify me on training days') }}</div><div v-if="remNote" class="text-xs text-[#ff6b6a] mt-1">{{ $tr(remNote) }}</div></div><span class="tog" :class="prefs.reminders && 'on'"><i/></span></div>
      <div class="pill md:pill-flat" @click="prefs.gifs = !prefs.gifs"><div><b>{{ $tr('Show exercise GIFs') }}</b><div class="max-md:!hidden md:block text-sm text-[#CDCBCA]/80">{{ $tr('Turn off to save data') }}</div></div><span class="tog" :class="prefs.gifs && 'on'"><i/></span></div>
      <NuxtLink to="/export" class="pill md:!hidden"><b>{{ $tr('Export my data') }}</b><span class="sub">›</span></NuxtLink>
      <NuxtLink to="/about" class="pill md:!hidden"><b>{{ $tr('About GainZ') }}</b><span class="sub">›</span></NuxtLink>
      <button class="pill w-full md:!hidden" @click="outOpen = true"><b class="text-[#D41514]">{{ $tr('Log out') }}</b></button>
      <button class="pill w-full md:!hidden" @click="delOpen = true"><b class="text-[#D41514]">{{ $tr('Delete account') }}</b><span class="sub">›</span></button>
      <button class="btn-red w-full mt-4 md:!hidden" @click="save">{{ saved ? $tr('Saved') : $tr('Save changes') }}</button>
    </div>
  </div>
  <div v-if="delOpen" class="fixed inset-0 z-50 bg-black/70 grid place-items-center p-4" @click.self="closeDel">
    <div class="w-full delete-dialog max-w-[460px] rounded-2xl bg-[#131111] border border-[#D41514]/60 p-5 md:p-7 shadow-[0_0_40px_rgba(212,21,20,.35)]">
      <div class="w-9 h-9 rounded-full border-2 border-[#D41514] grid place-items-center text-[#D41514] font-bold">!</div>
      <h2 class="text-xl md:text-[28px] md:mt-5 font-extrabold mt-3">{{ $tr('Delete your account?') }}</h2>
      <p class="text-sm md:text-base md:mt-3 text-[#CDCBCA]/80 mt-2">{{ $tr('This permanently deletes your account, workout plans and progress history. This cannot be undone.') }}</p>
      <p class="text-sm md:mt-6 mt-4">{{ $tr('Type') }} <b>DELETE</b> {{ $tr('to confirm') }}</p>
      <input v-model="confirm" class="w-full bg-[#21242c] rounded-lg px-4 py-2.5 md:py-3.5 mt-2 font-bold border border-[#D41514]/40" aria-label="confirm">
      <p v-if="a.error && a.error.startsWith('auth/requires') || a.error === 'delete/cloud-failed'" class="text-xs text-[#D41514] mt-2">{{ a.error === 'delete/cloud-failed' ? $tr('Could not delete your cloud data. Check your connection and try again.') : $tr('For safety, sign in again, then delete your account.') }}</p>
      <div class="grid grid-cols-2 gap-3 mt-4 md:mt-6"><button class="btn-dark border border-[#CDCBCA]/60" @click="closeDel">{{ $tr('Cancel') }}</button><button class="btn-red" :disabled="confirm !== 'DELETE'" :class="confirm !== 'DELETE' && 'opacity-40'" @click="a.remove()"><span class="md:hidden">{{ $tr('Delete') }}</span><span class="max-md:hidden">{{ $tr('Delete account') }}</span></button></div>
    </div>
  </div>
  <div v-if="outOpen" class="fixed inset-0 z-[70] bg-black/70 grid place-items-center p-5" @click.self="outOpen = false">
    <div class="w-full max-w-sm bg-[#131111] border border-[#2a2222] rounded-2xl p-5" role="dialog">
      <h3 class="font-bold text-lg">{{ $tr('Log out?') }}</h3>
      <p class="text-sm text-[#CDCBCA]/80 mt-2">{{ $tr('Are you sure you want to log out?') }}</p>
      <div class="flex gap-3 mt-5"><button type="button" class="btn-dark flex-1" @click="outOpen = false">{{ $tr('Cancel') }}</button><button type="button" class="btn-red flex-1" @click="doOut">{{ $tr('Log out') }}</button></div>
    </div>
  </div>
  <!-- tap-to-edit modals: Name / Email / Password / Goal -->
  <div v-if="editModal" class="fixed inset-0 z-[70] bg-black/70 grid place-items-center p-5" @click.self="editModal = ''">
    <div class="w-full max-w-sm bg-[#131111] border border-[#2a2222] rounded-2xl p-5" role="dialog">
      <h3 class="font-bold text-lg">{{ $tr(editModal === 'name' ? 'Edit name' : editModal === 'email' ? 'Edit email' : editModal === 'pw' ? 'Change password' : 'Choose your goal') }}</h3>
      <p v-if="(editModal === 'email' || editModal === 'pw') && !pwUser" class="text-sm text-[#CDCBCA]/80 mt-3">{{ $tr('Your account signs in with Google. Manage your email and password there.') }}</p>
      <input v-else-if="editModal === 'name'" v-model="nameTmp" maxlength="60" class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-4 text-sm text-white" @keyup.enter="saveEdit">
      <div v-else-if="editModal === 'goal'" class="mt-4">
        <div class="flex flex-wrap gap-2">
          <button v-for="g in goals" :key="g" type="button" class="chip rounded-full px-4 py-2 text-sm border" :class="prof.goal === g ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="pickGoal(g)">{{ $tr(g) }}</button>
          <button v-if="prof.customGoal" type="button" class="chip rounded-full px-4 py-2 text-sm border" :class="prof.goal === prof.customGoal ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="pickGoal(prof.customGoal)">{{ prof.customGoal }}</button>
          <button type="button" class="chip rounded-full px-4 py-2 text-sm border border-[#444] font-bold" @click="goalCustom = !goalCustom; customTmp = ''">+ {{ $tr('Add your own') }}</button>
        </div>
        <div v-if="goalCustom" class="mt-3">
          <input v-model="customTmp" maxlength="40" :placeholder="$tr('Type your goal')" class="w-full bg-[#21242c] rounded-lg px-4 py-3 text-sm text-white" @keyup.enter="saveCustomGoal">
          <button type="button" class="btn-red w-full mt-3 !py-3" :disabled="!customTmp.trim()" @click="saveCustomGoal">{{ $tr('Save') }}</button>
        </div>
      </div>
      <template v-else-if="editModal === 'email'">
        <input v-model="emailTmp" type="email" dir="ltr" class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-4 text-sm text-white text-start">
        <p class="text-xs text-[#CDCBCA]/80 mt-3">{{ $tr('Enter your current password to save this change.') }}</p>
        <PasswordInput v-model="curPw" :placeholder="$tr('Current password')" autocomplete="current-password" input-class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-2 text-sm text-white" />
      </template>
      <template v-else>
        <PasswordInput v-model="curPw" :placeholder="$tr('Current password')" autocomplete="current-password" input-class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-4 text-sm text-white" />
        <PasswordInput v-model="newPw" :placeholder="$tr('New password')" autocomplete="new-password" input-class="w-full bg-[#21242c] rounded-lg px-4 py-3 mt-2 text-sm text-white" />
      </template>
      <p v-if="modalErr" class="text-sm text-[#ff6b6a] mt-3">{{ $tr(modalErr) }}</p>
      <p v-if="modalNote" class="text-sm text-[#7ee2a0] mt-3">{{ $tr(modalNote) }}</p>
      <div class="flex gap-3 mt-5">
        <button type="button" class="btn-dark flex-1" @click="editModal = ''">{{ $tr(modalNote ? 'Done' : 'Cancel') }}</button>
        <button v-if="editModal === 'name' || ((editModal === 'email' || editModal === 'pw') && pwUser && !modalNote)" type="button" class="btn-red flex-1" :disabled="modalBusy" @click="saveEdit">{{ $tr('Save') }}</button>
      </div>
    </div>
  </div>
</template>
<style scoped>
.row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;cursor:pointer;font-size:15px}
@media(min-width:768px){.row{padding:14px 0;border-bottom:1px solid #2a2a2a}}
.sub{color:#CDCBCA;opacity:.8;font-size:14px}
.pill{display:flex;justify-content:space-between;align-items:center;background:#111;border:1px solid #2a2a2a;border-radius:999px;padding:10px 16px;margin-top:8px;cursor:pointer;font-size:15px}
@media(min-width:768px){.settings-profile,.settings-prefs{background:#111;border:1px solid #262626;border-radius:18px;padding:20px;min-height:620px}.settings-profile>div{border:0;background:transparent;padding:0}.pill{background:transparent;border:0;border-bottom:1px solid #2a2a2a;border-radius:0;padding:14px 0;margin:0}}
.tog{width:52px;height:28px;border-radius:999px;background:#333;position:relative;display:inline-block;flex:none}
.tog i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.15s}
.tog.on{background:#D41514}.tog.on i{left:27px}
@media(max-width:767px){.row{padding:5.5px 0}.pill{min-height:46px;padding:8px 16px;margin-top:6px}.settings-profile .card{padding-block:4.5px}.settings-profile .card .w-\[60px\]{width:52px;height:52px}.delete-dialog{padding:24px}.delete-dialog>div:first-child{width:44px;height:44px}.delete-dialog h2{font-size:24px}.delete-dialog>p{line-height:1.6}.delete-dialog input{padding-block:16px}.delete-dialog .btn-red,.delete-dialog .btn-dark{padding-block:16px}}
</style>
