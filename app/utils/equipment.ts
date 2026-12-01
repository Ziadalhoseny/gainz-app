// Equipment grouping for exercise lists inside a muscle (agreed layout: sections collapsed by default, tap to expand).
export const EQ_GROUPS = ['Cable', 'Bodyweight', 'Dumbbell', 'Barbell', 'Smith machine', 'Other'] as const
export type EqGroup = typeof EQ_GROUPS[number]
export function eqGroup(e: any): EqGroup {
  const g = String(e?.equipments?.[0] ?? e?.equipment ?? '').toLowerCase()
  if (g.includes('cable')) return 'Cable'
  if (g.includes('smith')) return 'Smith machine'
  if (g.includes('dumbbell')) return 'Dumbbell'
  if (g.includes('barbell')) return 'Barbell'
  if (g.includes('body weight') || g.includes('bodyweight')) return 'Bodyweight'
  return 'Other'
}
export function groupByEquipment(list: any[]): { name: EqGroup; items: any[] }[] {
  const out: { name: EqGroup; items: any[] }[] = []
  for (const g of EQ_GROUPS) {
    const items = list.filter(e => eqGroup(e) === g)
    if (items.length) out.push({ name: g, items })
  }
  return out
}
