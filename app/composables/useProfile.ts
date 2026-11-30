import { accountStorage } from '~/utils/accountStorage'
export function saveProfile(profile:any,prefs?:any) {
  const p={...profile}
  if (p.height!==null && p.height!=='' && (!Number.isFinite(Number(p.height))||p.height<100||p.height>250)) return false
  if (p.weight!==null && p.weight!=='' && (!Number.isFinite(Number(p.weight))||p.weight<30||p.weight>300)) return false
  if (p.age!==null && p.age!=='' && (!Number.isFinite(Number(p.age))||p.age<13||p.age>120)) return false
  let old:any={};try{old=JSON.parse(accountStorage.getItem('gainz_profile')||'{}')}catch{}
  if(old.onboarded)p.onboarded=true;accountStorage.setItem('gainz_profile',JSON.stringify(p))
  if (p.weight && p.weight!==old.weight) { let points:any[]=[];try{points=JSON.parse(accountStorage.getItem('gainz_weight_history')||'[]')}catch{};points.push({date:new Date().toISOString(),weight:Number(p.weight)});accountStorage.setItem('gainz_weight_history',JSON.stringify(points.slice(-1000))) }
  if(prefs)accountStorage.setItem('gainz_prefs',JSON.stringify(prefs))
  if(import.meta.client)window.dispatchEvent(new Event('gainz-profile-change'))
  return true
}
