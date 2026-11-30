import { accountStorage } from '~/utils/accountStorage'
import { defineStore } from 'pinia'
import { PRESETS } from '~/utils/presets'
export interface Day { name: string; muscles: string[]; exercises: Record<string, string[]> }
const mk = (id: string): Day[] => PRESETS.find(p => p.id === id)!.layout.map(d => ({ name: d.name, muscles: [...d.muscles], exercises: {} }))
export const usePlan = defineStore('plan', {
  state: () => ({ period: 'month' as 'day' | 'week' | 'month', split: 'ppl', days: mk('ppl'), active:false, activatedAt:'', targets:{} as Record<string,{sets:number;reps:number;kg:number}>, archives:[] as any[], activeState:null as any }),
  getters:{ liveDays:(s)=>s.activeState?.days || s.days, liveSplit:(s)=>s.activeState?.split||s.split,livePeriod:(s)=>s.activeState?.period||s.period },
  actions: {
    target(id:string) { return this.targets[id] ||= {sets:3,reps:10,kg:0} },
    moveMuscle(i:number, at:number, delta:number) { const d=this.days[i];if(!d)return;const to=at+delta;if(to<0||to>=d.muscles.length)return;const [m]=d.muscles.splice(at,1);d.muscles.splice(to,0,m!) },
    moveExercise(i:number,m:string,at:number,delta:number) { const l=this.days[i]?.exercises[m];if(!l)return;const to=at+delta;if(to<0||to>=l.length)return;const [id]=l.splice(at,1);l.splice(to,0,id!) },
    setSplit(id: string) { this.split = id; this.days = mk(id) },
    setCount(n: number) {
      while (this.days.length < n) this.days.push({ name: 'Day ' + (this.days.length + 1), muscles: [], exercises: {} })
      this.days.length = Math.max(1, Math.min(7, n))
    },
    addMuscle(i: number, m: string) { const d = this.days[i]; if (d && !d.muscles.includes(m)) d.muscles.push(m) },
    toggleEx(i: number, m: string, id: string) { const d = this.days[i]; if (!d) return; const l = d.exercises[m] ||= []; const k = l.indexOf(id); if (k >= 0) l.splice(k, 1); else l.push(id); },
    save(activate = false) { if (activate) { if (this.active) { try { const old=JSON.parse(accountStorage.getItem('gainz.plan')||'null');if(old?.active)this.archives.push({period:old.period,split:old.split,days:old.days,targets:old.targets,activatedAt:old.activatedAt}) } catch {} }; this.archives=this.archives.slice(-20);this.active=true;this.activatedAt=new Date().toISOString();this.activeState=JSON.parse(JSON.stringify({days:this.days,period:this.period,split:this.split,targets:this.targets,activatedAt:this.activatedAt})) }; if (import.meta.client) accountStorage.setItem('gainz.plan', JSON.stringify(this.$state)) },
    restore() { if (import.meta.client) { try { const r = JSON.parse(accountStorage.getItem('gainz.plan') || 'null'); if (r) { this.period = r.period; this.split = r.split; this.days = r.days; this.active=!!r.active;this.activatedAt=r.activatedAt||'';this.targets=r.targets||{};this.archives=r.archives||[];this.activeState=r.activeState||null } } catch {} } },
    removeMuscle(i: number, m: string) { const d = this.days[i]; if (d) {d.muscles = d.muscles.filter(x => x !== m);delete d.exercises[m]} }
  }
})
