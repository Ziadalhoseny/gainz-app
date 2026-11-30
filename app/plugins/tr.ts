import { AR } from '~/utils/ar'
export default defineNuxtPlugin((nuxt) => {
  const i18n: any = (nuxt as any).$i18n
  const tr = (s: string) => { const l = i18n.locale; const cur = typeof l === 'string' ? l : l?.value; return cur === 'ar' ? (AR[s] ?? s) : s }
  return { provide: { tr } }
})
