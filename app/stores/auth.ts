import { deleteCloudData } from '~/composables/useSync'
import { switchAccountCache, removeAccountCache } from '~/utils/accountStorage'
import { defineStore } from 'pinia'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, sendPasswordResetEmail, sendEmailVerification, updateProfile, updateEmail, updatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser, type User } from 'firebase/auth'
export const useAuth = defineStore('auth', {
  state: () => ({ user: null as { uid: string; email: string | null; name: string | null } | null, ready: false, error: '' }),
  actions: {
    fb() { return useNuxtApp().$fb as any },
    init() {
      const f = this.fb()
      if (!f) { this.ready = true; return }
      onAuthStateChanged(f.auth, (u: User | null) => { switchAccountCache(u?.uid || null); this.user = u ? { uid: u.uid, email: u.email, name: u.displayName } : null; this.ready = true;
        if (import.meta.client) { const pub = ['/sign-in','/terms','/privacy','/licenses']; if (!u && !pub.includes(window.location.pathname)) navigateTo('/sign-in') } if (u && import.meta.client && window.location.pathname==='/onboarding') {try{const p=JSON.parse(localStorage.getItem('gainz:'+u.uid+':gainz_profile')||'{}');if(p.onboarded)navigateTo('/')}catch{}} })
      // Back-arrow / bfcache restore: a restored cached page must not show inner pages signed out.
      if (import.meta.client) window.addEventListener('pageshow', () => { const pub = ['/sign-in','/terms','/privacy','/licenses']; if (!this.user && !pub.includes(window.location.pathname)) navigateTo('/sign-in') })
    },
    async run(fn: () => Promise<unknown>) { this.error = ''; try { await fn(); return true } catch (e: any) { this.error = e?.code || 'error'; return false } },
    signIn(email: string, pw: string) { return this.run(() => signInWithEmailAndPassword(this.fb().auth, email, pw)) },
    signUp(email: string, pw: string, name = '') { if(pw.length<8){this.error='auth/weak-password';return Promise.resolve(false)}; return this.run(async () => { const c = await createUserWithEmailAndPassword(this.fb().auth, email, pw); if (name) await updateProfile(c.user, { displayName: name }); if (name && this.user) this.user.name = name; await sendEmailVerification(c.user) }) },
    google() { return this.run(() => signInWithPopup(this.fb().auth, new GoogleAuthProvider())) },
    reset(email: string) { return this.run(async () => { try {await sendPasswordResetEmail(this.fb().auth,email)}catch(e:any){if(e?.code!=='auth/user-not-found')throw e} }) },
    isPasswordUser() { try { const u = this.fb()?.auth?.currentUser; return !!u?.providerData?.some((p: any) => p.providerId === 'password') } catch { return false } },
    async changeEmail(newEmail: string, curPw: string) {
      return this.run(async () => {
        const u = this.fb().auth.currentUser; if (!u || !u.email) throw Object.assign(new Error('no-user'), { code: 'auth/invalid-credential' })
        await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, curPw))
        await updateEmail(u, newEmail)
        if (this.user) this.user.email = newEmail
      })
    },
    async changePassword(curPw: string, newPw: string) {
      if (newPw.length < 8) { this.error = 'auth/weak-password'; return false }
      return this.run(async () => {
        const u = this.fb().auth.currentUser; if (!u || !u.email) throw Object.assign(new Error('no-user'), { code: 'auth/invalid-credential' })
        await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, curPw))
        await updatePassword(u, newPw)
      })
    },
    async out() { sessionStorage.removeItem('gainz_return'); if(!this.fb()) {switchAccountCache(null);this.user=null;await navigateTo('/sign-in');return}; await signOut(this.fb().auth); await navigateTo('/sign-in') },
    async remove() {
      this.error = ''
      const okCloud = await deleteCloudData()
      if (!okCloud) { this.error = 'delete/cloud-failed'; return false }
      const uid = this.user?.uid
      const ok = await this.run(() => deleteUser(this.fb().auth.currentUser))
      if (ok && uid) removeAccountCache(uid)
      // Do not rely on the auth-state listener alone: if the network drops mid-delete the listener can miss it.
      if (ok) await navigateTo('/sign-in')
      return ok
    }
  }
})
