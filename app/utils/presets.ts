export interface Preset { id: string; name: string; days: number; sub: string; layout: { name: string; muscles: string[] }[] }
const D = (name: string, muscles: string[]) => ({ name, muscles })
export const PRESETS: Preset[] = [
  { id: 'ppl', name: 'Push / Pull / Legs', days: 3, sub: '3 days a week', layout: [D('Push', ['Chest', 'Triceps', 'Front delts', 'Side delts']), D('Pull', ['Back', 'Biceps', 'Rear delts', 'Forearms']), D('Legs', ['Quads', 'Hamstrings', 'Glutes', 'Calves'])] },
  { id: 'upper_lower', name: 'Upper / Lower', days: 2, sub: '2 days a week', layout: [D('Upper', ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps']), D('Lower', ['Quads', 'Hamstrings', 'Glutes', 'Calves'])] },
  { id: 'full_body', name: 'Full body', days: 3, sub: '3 days a week', layout: [1, 2, 3].map(i => D('Full body ' + i, ['Chest', 'Back', 'Quads', 'Shoulders'])) },
  { id: 'bro_split', name: 'Bro split', days: 5, sub: '5 days, one muscle group per day', layout: [D('Chest', ['Chest']), D('Back', ['Back']), D('Shoulders', ['Shoulders']), D('Arms', ['Biceps', 'Triceps']), D('Legs', ['Quads', 'Hamstrings', 'Calves'])] },
  { id: 'arnold_split', name: 'Arnold split', days: 6, sub: '6 days: chest + back, shoulders + arms, legs', layout: [D('Chest + back', ['Chest', 'Back']), D('Shoulders + arms', ['Shoulders', 'Biceps', 'Triceps']), D('Legs', ['Quads', 'Hamstrings', 'Calves']), D('Chest + back', ['Chest', 'Back']), D('Shoulders + arms', ['Shoulders', 'Biceps', 'Triceps']), D('Legs', ['Quads', 'Hamstrings', 'Calves'])] },
  { id: 'phul', name: 'PHUL', days: 4, sub: '4 days: power + hypertrophy, upper / lower', layout: [D('Upper power', ['Chest', 'Back', 'Shoulders']), D('Lower power', ['Quads', 'Hamstrings']), D('Upper hypertrophy', ['Chest', 'Back', 'Biceps', 'Triceps']), D('Lower hypertrophy', ['Quads', 'Glutes', 'Calves'])] },
  { id: 'push_pull', name: 'Push / Pull', days: 2, sub: '2 days a week', layout: [D('Push', ['Chest', 'Shoulders', 'Triceps', 'Quads']), D('Pull', ['Back', 'Biceps', 'Hamstrings'])] },
  { id: 'five_by_five', name: '5×5', days: 3, sub: '3 days, five sets of five, heavy compounds', layout: [D('Workout A', ['Quads', 'Chest', 'Back']), D('Workout B', ['Quads', 'Shoulders', 'Back']), D('Workout A', ['Quads', 'Chest', 'Back'])] },
  { id: 'custom', name: 'Mix (custom)', days: 3, sub: 'Opens with 3 empty days', layout: [D('Day 1', []), D('Day 2', []), D('Day 3', [])] }
]
