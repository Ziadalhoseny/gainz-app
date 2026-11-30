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

## Credits

Exercise data and GIFs come from the free ExerciseDB V1 API by AscendAPI (https://oss.exercisedb.dev). GIFs are hotlinked, not stored. All exercise content belongs to its owners. GainZ is a non-commercial project.

## Legal text

The Terms of use and Privacy policy pages contain placeholder text and are not final legal wording.
