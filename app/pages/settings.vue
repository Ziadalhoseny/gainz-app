<script setup lang="ts">
import { useAuth } from '~/stores/auth'
import { saveProfile } from '~/composables/useProfile'
import { accountStorage } from '~/utils/accountStorage'

const a = useAuth(); const { locale, setLocale } = useI18n()
const prof = reactive({ name: '', goal: '', height: null as number | null, weight: null as number | null, age: null as number | null, photo:'' })
const prefs = reactive({ rest: 90, reminders: false, gifs: true })
const remNote = ref('')
async function toggleRem() { remNote.value = ''; if (prefs.reminders) { prefs.reminders = false; return }
  if (!import.meta.client || !('Notification' in window)) { remNote.value = 'Reminders are not supported in this browser.'; return }
  const r = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
  if (r === 'granted') prefs.reminders = true; else remNote.value = 'Notifications are blocked. Allow them in your browser settings.' }
async function chooseLang(l: 'en' | 'ar') { await setLocale(l); try { const o = JSON.parse(accountStorage.getItem('gainz_prefs') || '{}'); accountStorage.setItem('gainz_prefs', JSON.stringify({ rest: 90, reminders: false, gifs: true, ...o, ...prefs, language: l })); window.dispatchEvent(new Event('gainz-profile-change')) } catch {} }
const goals = ['Build muscle', 'Lose fat', 'Stay fit', 'Get stronger']; const rests = [60, 90, 120, 180]
const profileError=ref(''); const photoInput=ref<HTMLInputElement|null>(null);
async function photo(event:Event) { const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;if(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024){profileError.value='Use a JPEG or PNG up to 5 MB.';return};const image=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const size=Math.min(image.width,image.height);canvas.getContext('2d')!.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,256,256);prof.photo=canvas.toDataURL('image/jpeg',0.8);save() }
const delOpen = ref(false); const confirm = ref(''); const saved = ref(false); const resetSent = ref(false); const editName = ref(false)
onMounted(() => {
  try { Object.assign(prof, JSON.parse(accountStorage.getItem('gainz_profile') || '{}')) } catch {}
  try { Object.assign(prefs, JSON.parse(accountStorage.getItem('gainz_prefs') || '{}')) } catch {}
})
const email = computed(() => a.user?.email || '')
const cycleGoal = () => { prof.goal = goals[(goals.indexOf(prof.goal) + 1) % goals.length]! }
const cycleRest = () => { prefs.rest = rests[(rests.indexOf(prefs.rest) + 1) % rests.length]! }
function save() { if(!saveProfile(prof,{...prefs,language:locale.value})){profileError.value='Check height (100–250 cm), weight (30–300 kg) and age (13–120).';return};profileError.value=''; saved.value = true; setTimeout(() => saved.value = false, 2000) }
async function pw() { if (email.value && await a.reset(email.value)) resetSent.value = true }
function closeDel() { delOpen.value = false; confirm.value = '' }
</script>
<template>
  <div class="md:flex md:items-start md:justify-between">
    <div><h1 class="text-3xl md:text-4xl font-extrabold">{{ $t('settings.title') }}</h1><p class="max-md:!hidden md:block text-sm text-[#CDCBCA]/80 mt-1">{{ $tr('Manage your account and preferences') }}</p></div>
    <button class="max-md:!hidden md:block btn-dark border border-[#CDCBCA]/60 !px-6" @click="save">{{ saved ? $tr('Saved') : $tr('Save changes') }}</button>
  </div>
  <p v-if="profileError" class="text-[#ff6b6a] mt-3">{{ $tr(profileError) }}</p><div class="md:grid md:grid-cols-2 md:gap-4 max-md:-mt-[2.6px] md:mt-4 md:items-start">
    <div class="settings-profile md:card md:bg-[#111] md:p-4">
      <div class="card bg-[#111] p-4 md:border-0 md:bg-transparent md:p-0">
        <div class="flex items-center gap-4"><button type="button" class="w-[60px] h-[60px] md:w-[54px] md:h-[54px] rounded-full bg-[#D41514] overflow-hidden shrink-0" :aria-label="$tr('Upload photo')" @click="photoInput?.click()"><img v-if="prof.photo" :src="prof.photo" alt="" class="w-full h-full object-cover"></button><input ref="photoInput" type="file" accept="image/jpeg,image/png" class="hidden" @change="photo"><div><div class="font-bold text-lg">{{ prof.name || a.user?.name || $tr('Name') }}</div><div class="text-sm text-[#CDCBCA]/80">{{ email }}</div></div></div>
        <div class="max-md:!hidden md:grid grid-cols-3 gap-3 mt-4">
          <label class="rounded-xl bg-[#21242c] py-3 text-center"><span class="block text-sm text-[#CDCBCA]/80">{{ $tr('Height') }}</span><input v-model.number="prof.height" type="number" class="w-16 bg-transparent text-center font-bold text-lg"> <span class="font-bold">{{ $tr('cm') }}</span></label>
          <label class="rounded-xl bg-[#21242c] py-3 text-center"><span class="block text-sm text-[#CDCBCA]/80">{{ $tr('Weight') }}</span><input v-model.number="prof.weight" type="number" class="w-14 bg-transparent text-center font-bold text-lg"> <span class="font-bold">{{ $tr('kg') }}</span></label>
          <label class="rounded-xl bg-[#21242c] py-3 text-center"><span class="block text-sm text-[#CDCBCA]/80">{{ $tr('Age') }}</span><input v-model.number="prof.age" type="number" placeholder="—" class="w-16 bg-transparent text-center font-bold text-lg"></label>
        </div>
        <div class="border-t border-[#2a2a2a] mt-3 md:!hidden"/>
        <div class="mt-2 md:mt-3">
          <div class="row"><b>{{ $tr('Name') }}</b><span v-if="!editName" class="sub" @click="editName = true">{{ prof.name }} ›</span><input v-else v-model="prof.name" class="bg-[#21242c] rounded px-2 py-1 text-end text-sm" @keyup.enter="editName = false" @blur="editName = false"></div>
          <div class="row"><b>{{ $tr('Email') }}</b><span class="sub">{{ email }}</span></div>
          <div class="row" @click="cycleGoal"><b>{{ $tr('Goal') }}</b><span class="sub">{{ $tr(prof.goal) }} ›</span></div>
          <div class="row" @click="pw"><b>{{ $tr('Password') }}</b><span class="sub">{{ resetSent ? $tr('Reset link sent') : '•••••••• ›' }}</span></div>
          <NuxtLink to="/export" class="row max-md:!hidden"><b>{{ $tr('Export my data') }}</b><span class="sub">{{ $tr('Back up your workouts') }} ›</span></NuxtLink>
          <NuxtLink to="/about" class="row max-md:!hidden"><b>{{ $tr('About GainZ') }}</b><span class="sub">{{ $tr('Terms, privacy, credits') }} ›</span></NuxtLink>
          <button class="row w-full max-md:!hidden" @click="a.out()"><b>{{ $tr('Log out') }}</b><span class="sub">›</span></button>
          <button class="row w-full max-md:!hidden !border-0" @click="delOpen = true"><b class="text-[#D41514]">{{ $tr('Delete account') }}</b><span class="sub">{{ $tr('Permanently remove your data') }} ›</span></button>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-3 gap-3 mt-3 md:!hidden">
      <div class="rounded-2xl bg-[#111] border border-[#2a2a2a] py-[3px] text-center"><div class="text-sm text-[#CDCBCA]/80">{{ $tr('Height') }}</div><label class="flex justify-center items-baseline gap-[3px]"><input v-model.number="prof.height" :aria-label="$tr('Height')" type="number" min="100" max="250" class="w-[3ch] min-w-0 bg-transparent text-right font-bold" placeholder="—"> <span v-if="prof.height" class="font-bold">{{ $tr('cm') }}</span></label></div>
      <div class="rounded-2xl bg-[#111] border border-[#2a2a2a] py-[3px] text-center"><div class="text-sm text-[#CDCBCA]/80">{{ $tr('Weight') }}</div><label class="flex justify-center items-baseline gap-[3px]"><input v-model.number="prof.weight" :aria-label="$tr('Weight')" type="number" min="30" max="300" class="w-[3ch] min-w-0 bg-transparent text-right font-bold" placeholder="—"> <span v-if="prof.weight" class="font-bold">{{ $tr('kg') }}</span></label></div>
      <div class="rounded-2xl bg-[#111] border border-[#2a2a2a] py-[3px] text-center"><div class="text-sm text-[#CDCBCA]/80">{{ $tr('Age') }}</div><input v-model.number="prof.age" :aria-label="$tr('Age')" type="number" min="13" max="120" class="w-14 bg-transparent text-center font-bold" placeholder="—"></div>
    </div>
    <div class="settings-prefs md:card md:bg-[#111] md:p-4 mt-4 md:mt-0">
      <h2 class="font-bold text-lg mb-2">{{ $tr('Preferences') }}</h2>
      <div class="pill md:pill-flat" @click="cycleRest"><b><span class="md:hidden">{{ $tr('Rest timer') }}</span><span class="max-md:!hidden">{{ $tr('Default rest timer') }}</span></b><span class="sub">{{ prefs.rest }} {{ $tr('sec') }} ›</span></div>
      <div class="pill md:pill-flat"><b>{{ $tr('Language') }}</b><span class="flex gap-2"><button class="rounded-full px-3 py-0.5 text-sm border" :class="locale === 'en' ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="chooseLang('en')">EN</button><button class="rounded-full px-3 py-0.5 text-sm border" :class="locale === 'ar' ? 'bg-[#D41514] border-[#D41514]' : 'border-[#444]'" @click="chooseLang('ar')">ع</button></span></div>
      <div class="pill md:pill-flat"><div><b>{{ $tr('Dark theme') }}</b><div class="max-md:!hidden md:block text-sm text-[#CDCBCA]/80">{{ $tr('Always on') }}</div></div><span class="tog on"><i/></span></div>
      <div class="pill md:pill-flat" @click="toggleRem"><div><b>{{ $tr('Workout reminders') }}</b><div class="max-md:!hidden md:block text-sm text-[#CDCBCA]/80">{{ $tr('Notify me on training days') }}</div><div v-if="remNote" class="text-xs text-[#ff6b6a] mt-1">{{ $tr(remNote) }}</div></div><span class="tog" :class="prefs.reminders && 'on'"><i/></span></div>
      <div class="pill md:pill-flat" @click="prefs.gifs = !prefs.gifs"><div><b>{{ $tr('Show exercise GIFs') }}</b><div class="max-md:!hidden md:block text-sm text-[#CDCBCA]/80">{{ $tr('Turn off to save data') }}</div></div><span class="tog" :class="prefs.gifs && 'on'"><i/></span></div>
      <NuxtLink to="/export" class="pill md:!hidden"><b>{{ $tr('Export my data') }}</b><span class="sub">›</span></NuxtLink>
      <NuxtLink to="/about" class="pill md:!hidden"><b>{{ $tr('About GainZ') }}</b><span class="sub">›</span></NuxtLink>
      <button class="pill w-full md:!hidden" @click="a.out()"><b class="text-[#D41514]">{{ $tr('Log out') }}</b></button>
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
</template>
<style scoped>
.row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;cursor:pointer;font-size:15px}
@media(min-width:768px){.row{padding:14px 0;border-bottom:1px solid #2a2a2a}}
.sub{color:#CDCBCA;opacity:.8;font-size:14px}
.pill{display:flex;justify-content:space-between;align-items:center;background:#111;border:1px solid #2a2a2a;border-radius:999px;padding:6px 16px;margin-top:7px;cursor:pointer;font-size:15px}
@media(min-width:768px){.settings-profile,.settings-prefs{background:#111;border:1px solid #262626;border-radius:18px;padding:20px;min-height:620px}.settings-profile>div{border:0;background:transparent;padding:0}.pill{background:transparent;border:0;border-bottom:1px solid #2a2a2a;border-radius:0;padding:14px 0;margin:0}}
.tog{width:52px;height:28px;border-radius:999px;background:#333;position:relative;display:inline-block;flex:none}
.tog i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.15s}
.tog.on{background:#D41514}.tog.on i{left:27px}
@media(max-width:767px){.row{padding:5.5px 0}.pill{height:32.4px;padding:0 16px;margin-top:5px}.settings-profile .card{padding-block:4.5px}.settings-profile .card .w-\[60px\]{width:52px;height:52px}.delete-dialog{padding:24px}.delete-dialog>div:first-child{width:44px;height:44px}.delete-dialog h2{font-size:24px}.delete-dialog>p{line-height:1.6}.delete-dialog input{padding-block:16px}.delete-dialog .btn-red,.delete-dialog .btn-dark{padding-block:16px}}
</style>
