import { AR } from '~/utils/ar'
export default defineNuxtPlugin((nuxt) => {
  const i18n: any = (nuxt as any).$i18n
  const missing=new Set<string>();
  const tr = (s: string) => { const l = i18n.locale; const cur = typeof l === 'string' ? l : l?.value; if(import.meta.dev&&cur==='ar'&&!AR[s]&&!missing.has(s)){missing.add(s);console.warn('Missing Arabic translation:',s)};return cur === 'ar' ? (AR[s] ?? s) : s }
  return { provide: { tr } }
})
