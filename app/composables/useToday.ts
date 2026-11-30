import { usePlan } from '~/stores/plan'
export function useToday() {
  const plan=usePlan()
  // A cycle begins on activation, not on an invented calendar weekday.
  const index=computed(()=>{if(!plan.activatedAt)return 0;const elapsed=Math.max(0,Math.floor((Date.now()-new Date(plan.activatedAt).getTime())/864e5));return elapsed%Math.max(1,plan.liveDays.length)})
  const day=computed(()=>plan.liveDays[index.value])
  return {index,day}
}
