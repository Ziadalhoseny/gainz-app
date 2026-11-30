import { defineStore } from 'pinia'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, sendPasswordResetEmail, sendEmailVerification, deleteUser, type User } from 'firebase/auth'
export const useAuth = defineStore('auth', {
  state: () => ({ user: null as { uid: string; email: string | null; name: string | null } | null, ready: false, error: '' }),
  actions: {
    fb() { return useNuxtApp().$fb as any },
    init() {
      const f = this.fb()
      if (!f) { this.ready = true; return }
      onAuthStateChanged(f.auth, (u: User | null) => { this.user = u ? { uid: u.uid, email: u.email, name: u.displayName } : null; this.ready = true })
    },
    async run(fn: () => Promise<unknown>) { this.error = ''; try { await fn(); return true } catch (e: any) { this.error = e?.code || 'error'; return false } },
    signIn(email: string, pw: string) { return this.run(() => signInWithEmailAndPassword(this.fb().auth, email, pw)) },
    signUp(email: string, pw: string) { return this.run(async () => { const c = await createUserWithEmailAndPassword(this.fb().auth, email, pw); await sendEmailVerification(c.user) }) },
    google() { return this.run(() => signInWithPopup(this.fb().auth, new GoogleAuthProvider())) },
    reset(email: string) { return this.run(() => sendPasswordResetEmail(this.fb().auth, email)) },
    out() { return signOut(this.fb().auth) },
    async remove() {
      this.error = ''
      const okCloud = await deleteCloudData()
      if (!okCloud) { this.error = 'delete/cloud-failed'; return false }
      const ok = await this.run(() => deleteUser(this.fb().auth.currentUser))
      if (ok && import.meta.client) { for (const k of ['gainz.plan', 'gainz_log_v1', 'gainz_favs_v1', 'gainz_profile', 'gainz_prefs']) localStorage.removeItem(k) }
      return ok
    }
  }
})
