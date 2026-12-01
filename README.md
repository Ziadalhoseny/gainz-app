# GainZ

A personal training app: pick a training split, build your plan, log every set and watch your weights climb. English and Arabic (RTL).

Stack: Nuxt 4, Pinia, Tailwind CSS, Firebase (Auth and Firestore), @nuxt/i18n.

## Run locally

```bash
npm install
cp .env.example .env   # optional: add your own Firebase web config
npm run dev            # http://localhost:3000
```

Without Firebase config the app runs in local mode: plans, history and favourites are saved in the browser.

To run the production build locally (Node 20.6 or newer), the Firebase values are read at start-up, not baked into the build:

```bash
npm run build
PORT=3000 node --env-file=.env .output/server/index.mjs   # http://localhost:3000
```

## Firebase setup (accounts and cloud sync)

1. In the Firebase console create a project, then add a Web app and copy its config values.
2. Authentication: enable Email/Password and Google sign-in. Add `localhost` (and later your deployed domain) under Authentication, Settings, Authorized domains.
3. Firestore: create a database in production mode.
4. Copy `.env.example` to `.env` and fill in the six `NUXT_PUBLIC_FIREBASE_*` values from the web app config. Leave `NUXT_PUBLIC_USE_EMULATORS` empty. The `.env` file is git-ignored, so never commit it.
5. Publish the security rules in `firebase/firestore.rules` (`npx firebase-tools deploy --only firestore:rules --project <your-project-id>`, or paste the file into Firestore, Rules). Until they are published, sign-in works but cloud sync is denied and the app keeps working from local storage.
6. `npm run dev`, then sign up, build a plan and log a set. In the Firestore console you will see `users/<uid>/data/state` (plan, favourites, profile, preferences) and `users/<uid>/history/*` (one small document per logged exercise; a deleted entry stays as a tiny tombstone so an older offline device cannot bring it back).

**Firestore cost on the free (Spark) plan.** Free quota is 50,000 reads, 20,000 writes and 20,000 deletes per day. A device reads the whole history once (one read per entry, tombstones included), so a brand-new device or a cleared browser costs about as many reads as the account has history documents (4,000 entries is 4,000 reads). After that, each sign-in reads only documents whose server commit time `sv` is newer than the last one seen (with a 60 second overlap), which is typically a handful of reads. A full read is repeated at most every 30 days as a safety net. Every history write stores `sv` as the server time, enforced by the rules, so a device with a wrong clock cannot hide changes. Writes cost one write per changed entry. Publish `firebase/firestore.rules` (Firebase console, Firestore, Rules) before using sync, because writes without `sv` are rejected.

Deleting the account in Settings removes the signed-in user's cloud data and the Auth user. Rules tests run on the Firestore emulator: `python tests/firestore-rules.py` and `python tests/history-rules.py` (they need Java and the emulator jar, see the top of each file). `GROUP=A python tests/client-sync-emulator.py` and `GROUP=B ...` run the built app against local Auth and Firestore emulators (set `NUXT_PUBLIC_USE_EMULATORS` to the Firestore emulator port) and check full and incremental history pulls, migration, deletions and account delete without touching the cloud.

Production build: `npm run build` then `node .output/server/index.mjs`. Note that `NUXT_PUBLIC_*` values are compiled in at build time, so build with your `.env` in place.

## Credits

Exercise data and GIFs come from the free ExerciseDB V1 API by AscendAPI (https://oss.exercisedb.dev). GIFs are hotlinked, not stored. All exercise content belongs to its owners. GainZ is a non-commercial project.

## Legal text

The Terms of use and Privacy policy pages contain placeholder text and are not final legal wording.
