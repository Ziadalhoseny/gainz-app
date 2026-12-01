import { initializeApp, getApps } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'
export default defineNuxtPlugin<{fb: {app:ReturnType<typeof initializeApp>;auth:ReturnType<typeof getAuth>;db:ReturnType<typeof getFirestore>}|null}>(() => {
  const c = useRuntimeConfig().public
  if (!c.firebaseApiKey && !c.useEmulators) return { provide: { fb: null } }
  const app = getApps()[0] ?? initializeApp({
    apiKey: c.firebaseApiKey || 'demo-key', authDomain: c.firebaseAuthDomain, projectId: c.firebaseProjectId || 'demo-gainz',
    storageBucket: c.firebaseStorageBucket, messagingSenderId: c.firebaseMessagingSenderId, appId: c.firebaseAppId
  })
  const auth = getAuth(app); const db = getFirestore(app)
  if (c.useEmulators) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', Number(c.useEmulators) > 1 ? Number(c.useEmulators) : 8080) }
  return { provide: { fb: { app, auth, db } } }
})
