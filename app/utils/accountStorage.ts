import { usePlan } from '~/stores/plan'
import { useSession } from '~/stores/session'
import { useFavs } from '~/stores/favs'
// Every persistent value is keyed by authenticated uid, including on shared tabs.
let owner = 'guest'
const KEYS = ['gainz.plan', 'gainz_log_v1', 'gainz_tombs_v1', 'gainz_hsync_v1', 'gainz_hpull_v1', 'gainz_favs_v1', 'gainz_profile', 'gainz_prefs', 'gainz_draft_v1', 'gainz_onboarded', 'gainz_export', 'gainz_weight_history']
const key = (name: string) => `gainz:${owner}:${name}`
export const accountStorage = {
  getItem(name: string) { return localStorage.getItem(key(name)) },
  setItem(name: string, value: string) { localStorage.setItem(key(name), value) },
  removeItem(name: string) { localStorage.removeItem(key(name)) }
}
export function switchAccountCache(uid: string | null) {
  if (!import.meta.client) return
  const next = uid || 'guest'
  if (owner === next) return
  owner = next
  usePlan().$reset(); useSession().$reset(); useFavs().$reset()
  usePlan().restore(); useSession().load(); useFavs().load()
  // Legacy shared values cannot be attributed safely. Never import them.
  for (const k of KEYS) localStorage.removeItem(k)
}
export function removeAccountCache(uid: string) {
  if (!import.meta.client) return
  for (const k of KEYS) localStorage.removeItem(`gainz:${uid}:${k}`)
  localStorage.removeItem('gainz_account_' + uid)
}
