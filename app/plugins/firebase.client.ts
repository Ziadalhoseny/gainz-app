import { initializeApp, getApps } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, initializeFirestore, connectFirestoreEmulator } from 'firebase/firestore'
export default defineNuxtPlugin<{fb: {app:ReturnType<typeof initializeApp>;auth:ReturnType<typeof getAuth>;db:ReturnType<typeof getFirestore>}|null}>(() => {
  const c = useRuntimeConfig().public
  if (!c.firebaseApiKey && !c.useEmulators) return { provide: { fb: null } }
  const app = getApps()[0] ?? initializeApp({
    apiKey: c.firebaseApiKey || 'demo-key', authDomain: c.firebaseAuthDomain, projectId: c.firebaseProjectId || 'demo-gainz',
    storageBucket: c.firebaseStorageBucket, messagingSenderId: c.firebaseMessagingSenderId, appId: c.firebaseAppId
  })
  const auth = getAuth(app)
  let db: ReturnType<typeof getFirestore>
  if (c.useEmulators) {
    // 'same-origin': a front proxy serves auth/firestore emulators on the page's own origin,
    // so the build never depends on separate tunnel URLs that change when the sandbox restarts.
    const same = c.authEmulatorUrl === 'same-origin'
    connectAuthEmulator(auth, same ? location.origin : ((c.authEmulatorUrl as string) || 'http://127.0.0.1:9099'), { disableWarnings: true })
    const fsHost = same ? location.hostname : ((c.firestoreEmulatorHost as string) || '127.0.0.1')
    const fsPort = same ? (Number(location.port) || (location.protocol === 'https:' ? 443 : 80)) : (Number(c.firestoreEmulatorPort) || (Number(c.useEmulators) > 1 ? Number(c.useEmulators) : 8080))
    if (same ? location.protocol === 'https:' : c.firestoreEmulatorSsl) {
      // Remote emulator behind an https tunnel: connectFirestoreEmulator forces ssl=false,
      // so configure the instance directly with ssl + long polling.
      db = initializeFirestore(app, { host: `${fsHost}:${fsPort}`, ssl: true, experimentalForceLongPolling: true })
    } else {
      db = getFirestore(app)
      connectFirestoreEmulator(db, fsHost, fsPort)
    }
  } else {
    db = getFirestore(app)
  }
  return { provide: { fb: { app, auth, db } } }
})
